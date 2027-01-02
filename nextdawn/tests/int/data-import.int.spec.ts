import { describe, expect, it, vi } from 'vitest'
import type { PayloadRequest } from 'payload'

import { dataImportCollectionsEndpoint, dataImportEndpoint } from '@/endpoints/dataImport'

const createFile = (text: string): File => {
  const file = new File([text], 'posts.jsonl', { type: 'application/x-ndjson' })
  Object.defineProperty(file, 'stream', {
    value: () =>
      new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(text))
          controller.close()
        },
      }),
  })
  return file
}

const makeRequest = ({
  user = { id: 'import-user' },
  collections = [{ slug: 'posts', upload: undefined }],
  formData = new FormData(),
  findByID = vi.fn(),
  create = vi.fn(),
  update = vi.fn(),
}: {
  user?: { id: string } | null
  collections?: { slug: string; upload?: boolean; auth?: boolean }[]
  formData?: FormData
  findByID?: ReturnType<typeof vi.fn>
  create?: ReturnType<typeof vi.fn>
  update?: ReturnType<typeof vi.fn>
}): PayloadRequest =>
  ({
    user,
    formData: async () => formData,
    payload: {
      config: { collections },
      findByID,
      create,
      update,
      logger: { error: vi.fn() },
    },
  }) as unknown as PayloadRequest

describe('dataImportEndpoint', () => {
  it('requires authentication', async () => {
    const response = await dataImportEndpoint.handler(makeRequest({ user: null }))

    expect(response.status).toBe(401)
  })

  it('lists collections that need neither uploaded assets nor authentication secrets', async () => {
    const response = await dataImportCollectionsEndpoint.handler(
      makeRequest({
        collections: [
          { slug: 'posts' },
          { slug: 'media', upload: true },
          { slug: 'users', auth: true },
        ],
      }),
    )

    expect(await response.json()).toEqual({ collections: ['posts'] })
  })

  it('creates new records and updates matching IDs through Payload', async () => {
    const formData = new FormData()
    formData.set('collection', 'posts')
    formData.set(
      'file',
      createFile(
        '{"id":"existing","title":"Updated","createdAt":"old","updatedAt":"old"}\r\n' +
          '{"id":"new","title":"Created"}',
      ),
    )
    const findByID = vi.fn().mockResolvedValueOnce({ id: 'existing' }).mockResolvedValueOnce(null)
    const request = makeRequest({ formData, findByID })
    const response = await dataImportEndpoint.handler(request)

    expect(await response.json()).toMatchObject({
      collection: 'posts',
      imported: 2,
      created: 1,
      updated: 1,
      failed: 0,
    })
    expect(request.payload.update).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'existing',
        data: { title: 'Updated' },
        overrideAccess: false,
        user: request.user,
      }),
    )
    expect(request.payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { id: 'new', title: 'Created' },
        overrideAccess: false,
        user: request.user,
      }),
    )
  })

  it('reports malformed JSON with its line number', async () => {
    const formData = new FormData()
    formData.set('collection', 'posts')
    formData.set('file', createFile('{"id":"valid"}\nnot-json'))
    const response = await dataImportEndpoint.handler(makeRequest({ formData }))
    const result = await response.json()

    expect(response.status).toBe(400)
    expect(result).toMatchObject({
      imported: 1,
      failed: 1,
      errors: [{ line: 2 }],
    })
  })

  it('rejects imports into upload and authentication collections', async () => {
    const formData = new FormData()
    formData.set('collection', 'media')
    formData.set('file', createFile('{"id":"media-id"}'))
    const response = await dataImportEndpoint.handler(
      makeRequest({
        collections: [{ slug: 'media', upload: true }],
        formData,
      }),
    )

    expect(response.status).toBe(400)

    formData.set('collection', 'users')
    const authResponse = await dataImportEndpoint.handler(
      makeRequest({
        collections: [{ slug: 'users', auth: true }],
        formData,
      }),
    )

    expect(authResponse.status).toBe(400)
  })
})

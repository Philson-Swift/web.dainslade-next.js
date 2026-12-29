import { describe, expect, it, vi } from 'vitest'
import type { PayloadRequest } from 'payload'

import { mongoExportEndpoint } from '@/endpoints/mongoExport'

const makeRequest = ({
  url,
  user = { id: 'export-user' },
  collections = [{ slug: 'posts' }],
  find = vi.fn(),
}: {
  url?: string
  user?: { id: string } | null
  collections?: { slug: string }[]
  find?: ReturnType<typeof vi.fn>
}): PayloadRequest =>
  ({
    url,
    user,
    payload: {
      config: { collections },
      find,
      logger: { error: vi.fn() },
    },
  }) as unknown as PayloadRequest

describe('mongoExportEndpoint', () => {
  it('requires an authenticated user', async () => {
    const response = await mongoExportEndpoint.handler(makeRequest({ user: null }))

    expect(response.status).toBe(401)
  })

  it('lists configured collections for the dashboard selector', async () => {
    const response = await mongoExportEndpoint.handler(
      makeRequest({
        collections: [{ slug: 'posts' }, { slug: 'media' }],
        url: 'http://localhost/api/mongo-export',
      }),
    )

    expect(await response.json()).toEqual({ collections: ['posts', 'media'] })
  })

  it('rejects collection names that are not configured', async () => {
    const response = await mongoExportEndpoint.handler(
      makeRequest({
        url: 'http://localhost/api/mongo-export?collection=unknown',
      }),
    )

    expect(response.status).toBe(404)
  })

  it('exports access-controlled collection data as paginated JSON Lines', async () => {
    const firstPage = Array.from({ length: 500 }, (_, index) => ({ id: `${index}` }))
    const secondPage = [{ id: 'last' }]
    const find = vi.fn().mockResolvedValueOnce({ docs: firstPage }).mockResolvedValueOnce({
      docs: secondPage,
    })
    const request = makeRequest({
      find,
      url: 'http://localhost/api/mongo-export?collection=posts',
    })

    const response = await mongoExportEndpoint.handler(request)
    const lines = (await response.text()).trim().split('\n')

    expect(response.headers.get('Content-Type')).toContain('application/x-ndjson')
    expect(response.headers.get('Content-Disposition')).toContain('posts.jsonl')
    expect(lines).toHaveLength(501)
    expect(lines.at(-1)).toBe('{"id":"last"}')
    expect(find).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        collection: 'posts',
        depth: 0,
        limit: 500,
        overrideAccess: false,
        page: 1,
        pagination: false,
        user: request.user,
      }),
    )
    expect(find).toHaveBeenNthCalledWith(2, expect.objectContaining({ page: 2 }))
  })
})

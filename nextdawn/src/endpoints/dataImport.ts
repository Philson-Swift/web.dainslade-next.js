import type { CollectionSlug, PayloadRequest } from 'payload'

const maxFileSize = 100 * 1024 * 1024
const maxLineLength = 10 * 1024 * 1024

type ImportDocument = Record<string, unknown> & {
  id: number | string
}

class JSONLineError extends Error {
  constructor(
    message: string,
    readonly line: number,
  ) {
    super(message)
  }
}

const isImportDocument = (value: unknown): value is ImportDocument => {
  if (typeof value !== 'object' || value === null || Array.isArray(value) || !('id' in value)) {
    return false
  }

  return (
    (typeof value.id === 'string' && value.id.trim().length > 0) || typeof value.id === 'number'
  )
}

const parseJSONLine = (text: string, line: number): unknown => {
  try {
    return JSON.parse(text) as unknown
  } catch (error) {
    throw new JSONLineError(
      `Invalid JSON on line ${line}: ${error instanceof Error ? error.message : 'parse error'}`,
      line,
    )
  }
}

async function* readJSONLines(file: File): AsyncGenerator<{ line: number; value: unknown }> {
  const reader = file.stream().getReader()
  const decoder = new TextDecoder()
  let remainder = ''
  let line = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      remainder += decoder.decode(value, { stream: !done })

      let newlineIndex = remainder.indexOf('\n')
      while (newlineIndex !== -1) {
        const text = remainder.slice(0, newlineIndex).replace(/\r$/, '')
        remainder = remainder.slice(newlineIndex + 1)
        line += 1

        if (text.length > maxLineLength) {
          throw new JSONLineError(`Line ${line} exceeds the 10 MB line limit.`, line)
        }
        if (text.trim()) {
          yield { line, value: parseJSONLine(text, line) }
        }

        newlineIndex = remainder.indexOf('\n')
      }

      if (remainder.length > maxLineLength) {
        throw new JSONLineError(`Line ${line + 1} exceeds the 10 MB line limit.`, line + 1)
      }
      if (done) break
    }

    if (remainder.trim()) {
      line += 1
      yield { line, value: parseJSONLine(remainder.replace(/\r$/, ''), line) }
    }
  } finally {
    reader.releaseLock()
  }
}

export const dataImportEndpoint = {
  path: '/data-import',
  method: 'post' as const,
  handler: async (req: PayloadRequest) => {
    if (!req.user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 })
    }

    if (!req.formData) {
      return Response.json({ error: 'Multipart form data is required.' }, { status: 400 })
    }

    const formData = await req.formData()
    const collectionName = formData.get('collection')
    const file = formData.get('file')

    if (typeof collectionName !== 'string' || !(file instanceof File)) {
      return Response.json({ error: 'A collection and JSONL file are required.' }, { status: 400 })
    }

    const collection = req.payload.config.collections.find(({ slug }) => slug === collectionName)
    if (!collection) {
      return Response.json({ error: 'Collection not found.' }, { status: 404 })
    }
    if (collection.upload || collection.auth) {
      return Response.json(
        {
          error:
            'Upload and authentication collections require additional data and cannot be imported from JSONL.',
        },
        { status: 400 },
      )
    }
    if (file.size > maxFileSize) {
      return Response.json({ error: 'Import files must be 100 MB or smaller.' }, { status: 413 })
    }

    let created = 0
    let updated = 0
    let failed = 0
    let imported = 0
    const errors: { line: number; message: string }[] = []

    try {
      for await (const { line, value } of readJSONLines(file)) {
        try {
          if (!isImportDocument(value)) {
            throw new Error('Each JSONL record must be an object with an id.')
          }

          const { id, createdAt: _createdAt, updatedAt: _updatedAt, ...data } = value
          const existing = await req.payload.findByID({
            collection: collection.slug as CollectionSlug,
            id,
            disableErrors: true,
            overrideAccess: false,
            req,
            user: req.user,
          })

          if (existing) {
            await req.payload.update({
              collection: collection.slug as CollectionSlug,
              id,
              data: data as never,
              depth: 0,
              overrideAccess: false,
              req,
              user: req.user,
            })
            updated += 1
          } else {
            await req.payload.create({
              collection: collection.slug as CollectionSlug,
              data: { ...data, id } as never,
              depth: 0,
              overrideAccess: false,
              req,
              user: req.user,
            })
            created += 1
          }

          imported += 1
        } catch (error) {
          failed += 1
          errors.push({
            line,
            message: error instanceof Error ? error.message : 'Import failed.',
          })
        }
      }
    } catch (error) {
      req.payload.logger.error({ err: error, message: `Failed to import "${collection.slug}"` })
      return Response.json(
        {
          collection: collection.slug,
          created,
          updated,
          imported,
          failed: failed + 1,
          errors: [
            ...errors,
            {
              line: error instanceof JSONLineError ? error.line : 0,
              message: error instanceof Error ? error.message : 'Unable to read the JSONL file.',
            },
          ],
        },
        { status: 400 },
      )
    }

    return Response.json({
      collection: collection.slug,
      created,
      updated,
      imported,
      failed,
      errors,
    })
  },
}

export const dataImportCollectionsEndpoint = {
  path: '/data-import',
  method: 'get' as const,
  handler: async (req: PayloadRequest) => {
    if (!req.user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 })
    }

    return Response.json({
      collections: req.payload.config.collections
        .filter(({ upload, auth }) => !upload && !auth)
        .map(({ slug }) => slug),
    })
  },
}

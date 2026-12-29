import type { PayloadRequest } from 'payload'

const batchSize = 500

export const mongoExportEndpoint = {
  path: '/mongo-export',
  method: 'get' as const,
  handler: async (req: PayloadRequest) => {
    if (!req.user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 })
    }

    if (!req.url) {
      return Response.json({ error: 'A request URL is required.' }, { status: 400 })
    }

    const collectionName = new URL(req.url).searchParams.get('collection')

    if (!collectionName) {
      return Response.json({
        collections: req.payload.config.collections.map(({ slug }) => slug),
      })
    }

    const collection = req.payload.config.collections.find(({ slug }) => slug === collectionName)

    if (!collection) {
      return Response.json({ error: 'Collection not found.' }, { status: 404 })
    }

    const encoder = new TextEncoder()
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          let page = 1
          let hasMoreDocuments = true

          while (hasMoreDocuments) {
            const result = await req.payload.find({
              collection: collection.slug,
              depth: 0,
              limit: batchSize,
              overrideAccess: false,
              page,
              pagination: false,
              req,
              user: req.user,
            })

            for (const doc of result.docs) {
              const json = JSON.stringify(doc)
              if (json === undefined) {
                throw new Error(`Unable to serialize a document from "${collection.slug}".`)
              }
              controller.enqueue(encoder.encode(`${json}\n`))
            }

            hasMoreDocuments = result.docs.length === batchSize
            page += 1
          }

          controller.close()
        } catch (error) {
          req.payload.logger.error({ err: error, message: 'Failed to export collection data' })
          controller.error(error)
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="${collection.slug}.jsonl"`,
        'Content-Type': 'application/x-ndjson; charset=utf-8',
      },
    })
  },
}

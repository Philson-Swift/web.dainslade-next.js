import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { isBulkMediaUpdateRequest, mergeMediaTags, normalizeMediaTagFilter } from './mediaTags'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  admin: {
    components: {
      beforeList: ['@/components/MediaFilterGroupsAnd'],
    },
  },
  hooks: {
    beforeOperation: [
      ({ args, operation }) => {
        if ((operation !== 'read' && operation !== 'count') || !('where' in args) || !args.where) {
          return
        }

        return {
          ...args,
          where: normalizeMediaTagFilter(args.where),
        }
      },
    ],
    beforeChange: [
      ({ data, operation, originalDoc, req }) => {
        if (operation !== 'update' || !isBulkMediaUpdateRequest(req) || !Array.isArray(data.tags)) {
          return data
        }

        return {
          ...data,
          tags: mergeMediaTags(originalDoc?.tags, data.tags),
        }
      },
    ],
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      //required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      maxRows: 30,
      admin: {
        description: 'Add tags to this media item for Media and gallery filters.',
      },
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}

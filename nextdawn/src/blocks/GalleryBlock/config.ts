import type { Block } from 'payload'

export const Gallery: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: {
    singular: 'Image Gallery',
    plural: 'Image Galleries',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: '1 columns', value: '1' },
        { label: '2 columns', value: '2' },
        { label: '3 columns', value: '3' },
        { label: '4 columns', value: '4' },
        { label: '5 columns', value: '5' },
      ],
      required: true,
    },
    {
      name: 'limit',
      type: 'number',
      label: 'Images per page',
      defaultValue: 12,
      min: 1,
      required: true,
      admin: {
        step: 1,
        description: 'Number of images to show on each gallery page.',
      },
    },
    {
      name: 'images',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: {
            mimeType: {
              contains: 'image',
            },
          },
        },
        {
          name: 'caption',
          type: 'text',
        },
      ],
    },
  ],
}

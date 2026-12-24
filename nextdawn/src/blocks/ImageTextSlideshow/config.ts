import type { Block } from 'payload'

import { defaultLexical } from '@/fields/defaultLexical'

export const ImageTextSlideshow: Block = {
  slug: 'imageTextSlideshow',
  interfaceName: 'ImageTextSlideshowBlock',
  labels: {
    singular: 'Image Slideshow with Text',
    plural: 'Image Slideshows with Text',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'titleUrl',
      type: 'text',
      label: 'Title custom URL',
      required: true,
      admin: {
        description: 'Clicking the title will open this URL.',
      },
    },
    {
      name: 'openInNewTab',
      type: 'checkbox',
      label: 'Open title link in a new tab',
      defaultValue: false,
    },
    {
      name: 'sideMargin',
      type: 'select',
      label: 'Side margin',
      defaultValue: 'medium',
      required: true,
      options: [
        { label: 'None', value: 'none' },
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
      ],
    },
    {
      name: 'images',
      type: 'array',
      label: 'Slideshow images',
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
      ],
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Text',
      required: true,
      editor: defaultLexical,
    },
  ],
}

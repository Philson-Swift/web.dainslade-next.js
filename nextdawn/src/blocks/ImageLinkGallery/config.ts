import type { Block } from 'payload'

import {
  galleryCommonFields,
  galleryFiltersField,
  galleryImagesField,
} from '@/blocks/GalleryBlock/fields'
import { link } from '@/fields/link'

export const ImageLinkGallery: Block = {
  slug: 'imageLinkGallery',
  interfaceName: 'ImageLinkGalleryBlock',
  labels: {
    singular: 'Image Link Gallery',
    plural: 'Image Link Galleries',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
    },
    ...galleryCommonFields,
    galleryImagesField(true),
    {
      name: 'bulkImageLinks',
      type: 'array',
      label: 'Bulk image destinations',
      admin: {
        initCollapsed: true,
        description:
          'Add one destination for each bulk-selected image. Match the image here to the same image in Bulk images. Images without a mapping will not be clickable.',
      },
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
          admin: {
            allowCreate: false,
          },
        },
        link({
          appearances: false,
          disableLabel: true,
          overrides: {
            label: 'Destination',
            required: true,
          },
        }),
      ],
    },
    galleryFiltersField,
  ],
}

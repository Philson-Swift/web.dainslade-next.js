import type { Block } from 'payload'

import {
  galleryCommonFields,
  galleryFiltersField,
  galleryImagesField,
} from '@/blocks/GalleryBlock/fields'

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
    ...galleryCommonFields,
    galleryImagesField(),
    galleryFiltersField,
  ],
}

import type { Field } from 'payload'

import { link } from '@/fields/link'
//
export const galleryCommonFields: Field[] = [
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
      { label: '6 columns', value: '6' },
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
    name: 'bulkImages',
    type: 'upload',
    relationTo: 'media',
    hasMany: true,
    filterOptions: {
      mimeType: {
        contains: 'image',
      },
    },
    admin: {
      allowCreate: true,
      isSortable: true,
      description:
        'Upload or select multiple images. They appear after Individual images; drag to reorder this group. Set captions in each Media item.',
    },
  },
]

export const galleryImagesField = (withLink = false): Field => ({
  name: 'images',
  type: 'array',
  label: 'Individual images',
  admin: {
    description: withLink
      ? 'Add individual images with their captions and destinations.'
      : 'Add individual images here when you want to set a gallery-specific caption.',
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
    },
    {
      name: 'caption',
      type: 'text',
    },
    ...(withLink
      ? [
          link({
            appearances: false,
            disableLabel: true,
            overrides: {
              label: 'Destination',
              required: true,
            },
          }),
        ]
      : []),
  ],
})

export const galleryFiltersField: Field = {
  name: 'filters',
  type: 'array',
  label: 'Gallery filters',
  admin: {
    initCollapsed: true,
    description:
      'Configure optional visitor filters. Images must match every active checkbox and selected dropdown value.',
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      required: true,
      admin: {
        description: 'Text displayed beside the checkbox or above the dropdown.',
      },
    },
    {
      name: 'filterType',
      type: 'select',
      label: 'Control type',
      required: true,
      defaultValue: 'checkbox',
      options: [
        { label: 'Checkbox', value: 'checkbox' },
        { label: 'Dropdown', value: 'dropdown' },
      ],
    },
    {
      name: 'tag',
      type: 'text',
      label: 'Tag value',
      admin: {
        condition: (_, siblingData) => siblingData?.filterType === 'checkbox',
        description: 'Images must have this tag when the checkbox is checked.',
      },
    },
    {
      name: 'options',
      type: 'array',
      label: 'Dropdown options',
      admin: {
        condition: (_, siblingData) => siblingData?.filterType === 'dropdown',
        initCollapsed: true,
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Option label',
        },
        {
          name: 'tag',
          type: 'text',
          required: true,
          label: 'Matching tag value',
        },
      ],
    },
  ],
}

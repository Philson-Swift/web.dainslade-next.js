import type { Block, Field } from 'payload'

import { Archive } from '../ArchiveBlock/config'
import { CallToAction } from '../CallToAction/config'
import { Content } from '../Content/config'
import { FormBlock } from '../Form/config'
import { Gallery } from '../GalleryBlock/config'
import { HtmlEmbed } from '../HtmlEmbed/config'
import { ImageLinkGallery } from '../ImageLinkGallery/config'
import { ImageTextSlideshow } from '../ImageTextSlideshow/config'
import { MediaBlock } from '../MediaBlock/config'

const columnBlocks = [
  Content,
  MediaBlock,
  Gallery,
  ImageLinkGallery,
  ImageTextSlideshow,
  HtmlEmbed,
  CallToAction,
  Archive,
  FormBlock,
]

const columnContentFields: Field[] = Array.from({ length: 6 }, (_, index) => {
  const columnNumber = index + 1

  return {
    name: `column${columnNumber}Blocks`,
    type: 'blocks',
    label: `Column ${columnNumber} content`,
    blocks: columnBlocks,
    admin: {
      condition: (_data, siblingData) => Number(siblingData?.columnsCount || 0) >= columnNumber,
    },
  }
})

export const ColumnLayout: Block = {
  slug: 'columnLayout',
  interfaceName: 'ColumnLayoutBlock',
  labels: {
    singular: 'Column Layout',
    plural: 'Column Layouts',
  },
  fields: [
    {
      name: 'columnsCount',
      type: 'select',
      label: 'Number of columns',
      defaultValue: '2',
      required: true,
      options: Array.from({ length: 6 }, (_, index) => {
        const count = index + 1
        return { label: String(count), value: String(count) }
      }),
      admin: {
        description: 'Choose how many column-content slots to display.',
      },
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
      admin: {
        description: 'Sets the left and right outer margin for the layout.',
      },
    },
    ...columnContentFields,
  ],
}

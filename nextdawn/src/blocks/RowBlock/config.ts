import type { Block } from 'payload'

import { Archive } from '../ArchiveBlock/config'
import { CallToAction } from '../CallToAction/config'
import { Content } from '../Content/config'
import { FormBlock } from '../Form/config'
import { Gallery } from '../GalleryBlock/config'
import { ImageLinkGallery } from '../ImageLinkGallery/config'
import { ImageTextSlideshow } from '../ImageTextSlideshow/config'
import { HtmlEmbed } from '../HtmlEmbed/config'
import { MediaBlock } from '../MediaBlock/config'

export const Row: Block = {
  slug: 'row',
  interfaceName: 'RowBlock',
  labels: {
    singular: 'Row Layout',
    plural: 'Row Layouts',
  },
  fields: [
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
        description: 'Sets the left and right outer margin for the entire row.',
      },
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Columns',
      minRows: 1,
      maxRows: 6,
      required: true,
      admin: {
        description:
          'Add one column for each item you want side by side. Items in the same column stack vertically; columns stack on small screens.',
      },
      fields: [
        {
          name: 'blocks',
          type: 'blocks',
          label: 'Column content',
          blocks: [
            Content,
            MediaBlock,
            Gallery,
            ImageLinkGallery,
            ImageTextSlideshow,
            HtmlEmbed,
            CallToAction,
            Archive,
            FormBlock,
          ],
        },
      ],
    },
  ],
}

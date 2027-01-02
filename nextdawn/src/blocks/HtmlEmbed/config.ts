import type { Block } from 'payload'

export const HtmlEmbed: Block = {
  slug: 'htmlEmbed',
  interfaceName: 'HtmlEmbedBlock',
  labels: {
    singular: 'HTML Embed',
    plural: 'HTML Embeds',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Accessible title',
      required: true,
    },
    {
      name: 'html',
      type: 'code',
      label: 'HTML',
      required: true,
      admin: {
        language: 'html',
        description:
          'Rendered in an isolated frame. Scripts are allowed, but the embed cannot access the parent page. Forms and popups are blocked.',
      },
    },
    {
      name: 'height',
      type: 'number',
      label: 'Frame height (px)',
      defaultValue: 450,
      min: 100,
      max: 2000,
      required: true,
    },
  ],
}

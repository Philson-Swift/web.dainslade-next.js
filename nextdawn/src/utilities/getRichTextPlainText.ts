import type { Media } from '@/payload-types'

const blockNodeTypes = new Set(['heading', 'listitem', 'paragraph', 'quote'])

const getNodeText = (node: unknown): string => {
  if (Array.isArray(node)) return node.map(getNodeText).join('')
  if (typeof node !== 'object' || node === null) return ''

  const record = node as Record<string, unknown>
  if (typeof record.text === 'string') return record.text
  if (record.type === 'linebreak') return '\n'

  const children = Array.isArray(record.children) ? record.children.map(getNodeText).join('') : ''
  return typeof record.type === 'string' && blockNodeTypes.has(record.type)
    ? `${children}\n`
    : children
}

export const getRichTextPlainText = (content: Media['caption']): string => {
  if (!content) return ''
  return getNodeText(content.root.children).trim()
}

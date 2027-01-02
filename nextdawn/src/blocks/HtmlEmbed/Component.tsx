import type { HtmlEmbedBlock as HtmlEmbedProps } from '@/payload-types'
import React from 'react'

export const HtmlEmbedBlock: React.FC<HtmlEmbedProps> = ({ html, height, title }) => {
  if (!html.trim()) return null

  return (
    <iframe
      title={title}
      srcDoc={html}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      loading="lazy"
      className="w-full border-0"
      style={{ height: `${height}px` }}
    />
  )
}

import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HtmlEmbedBlock } from '@/blocks/HtmlEmbed/Component'

describe('HtmlEmbedBlock', () => {
  it('renders HTML inside a sandboxed frame with its configured height', () => {
    render(
      <HtmlEmbedBlock
        blockType="htmlEmbed"
        title="Embedded content"
        html="<script>window.parent.document.body.innerHTML = 'changed'</script>"
        height={600}
      />,
    )

    const frame = screen.getByTitle('Embedded content')
    expect(frame.getAttribute('srcdoc')).toContain('<script>')
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts')
    expect(frame.getAttribute('sandbox')).not.toContain('allow-same-origin')
    expect(frame.getAttribute('referrerpolicy')).toBe('no-referrer')
    expect(frame.getAttribute('style')).toContain('height: 600px')
  })

  it('does not render an empty embed', () => {
    const { container } = render(
      <HtmlEmbedBlock blockType="htmlEmbed" title="Empty content" html="  " height={450} />,
    )

    expect(container.querySelector('iframe')).toBeNull()
  })
})

import { render } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { ContentBlock } from '@/blocks/Content/Component'
import { RowBlock } from '@/blocks/RowBlock/Component'

vi.mock('@/components/RichText', () => ({ default: () => null }))
vi.mock('@/components/Media', () => ({ Media: () => null }))
vi.mock('@/blocks/RenderBlocks', () => ({
  RenderBlocks: ({ insideRow }: { insideRow?: boolean }) => (
    <div data-testid="rendered-blocks" data-inside-row={insideRow ? 'true' : 'false'} />
  ),
}))

describe('RowBlock', () => {
  it('renders equal columns and the selected side margin', () => {
    const { container } = render(
      <RowBlock
        blockType="row"
        sideMargin="large"
        columns={[
          { id: 'first', blocks: [] },
          { id: 'second', blocks: [] },
          { id: 'third', blocks: [] },
        ]}
      />,
    )

    const row = container.querySelector('[aria-label="Row layout"]')
    expect(row?.className).toContain('lg:grid-cols-3')
    expect(row?.className).toContain('mx-16')
    expect(row?.className).toContain('items-start')
    expect(row?.children.length).toBe(3)
    expect(container.querySelectorAll('[data-inside-row="true"]')).toHaveLength(3)
    expect(row?.children[0].getAttribute('class')).toContain('gap-8')
  })

  it('removes the standalone content container when nested in a row', () => {
    const { container, rerender } = render(
      <ContentBlock blockType="content" columns={[]} insideRow />,
    )

    expect(container.firstElementChild?.className).toContain('min-w-0')
    expect(container.firstElementChild?.className).not.toContain('container')

    rerender(<ContentBlock blockType="content" columns={[]} />)
    expect(container.firstElementChild?.className).toContain('container')
    expect(container.firstElementChild?.className).toContain('my-16')
  })
})

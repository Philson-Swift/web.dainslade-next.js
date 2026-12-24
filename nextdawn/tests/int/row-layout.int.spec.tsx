import { render } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { RowBlock } from '@/blocks/RowBlock/Component'

vi.mock('@/blocks/RenderBlocks', () => ({
  RenderBlocks: () => null,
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
    expect(row?.children.length).toBe(3)
  })
})

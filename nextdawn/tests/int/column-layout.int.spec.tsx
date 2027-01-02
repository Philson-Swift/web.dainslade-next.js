import { render } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { ColumnLayoutBlock } from '@/blocks/ColumnLayout/Component'
import { ColumnLayout } from '@/blocks/ColumnLayout/config'

vi.mock('@/blocks/RenderBlocks', () => ({
  RenderBlocks: ({ blocks }: { blocks: unknown[] }) => (
    <div data-testid="column-blocks">{blocks.length}</div>
  ),
}))

describe('ColumnLayoutBlock', () => {
  it('shows exactly the configured number of content fields', () => {
    const visibleColumns = ColumnLayout.fields.flatMap((field) => {
      const condition = field.admin?.condition
      if (typeof condition !== 'function' || !('name' in field)) return []

      return condition(
        {},
        { columnsCount: '3' },
        { blockData: {}, operation: 'read', path: [], user: null },
      )
        ? [field.name]
        : []
    })

    expect(visibleColumns).toEqual(['column1Blocks', 'column2Blocks', 'column3Blocks'])
  })

  it('renders the selected number of content columns', () => {
    const { container } = render(
      <ColumnLayoutBlock
        blockType="columnLayout"
        columnsCount="3"
        sideMargin="none"
        column1Blocks={[]}
        column2Blocks={[]}
        column3Blocks={[]}
        column4Blocks={[]}
        column5Blocks={[]}
        column6Blocks={[]}
      />,
    )

    const layout = container.querySelector('[aria-label="Column layout"]')
    expect(layout?.className).toContain('lg:grid-cols-3')
    expect(layout?.children).toHaveLength(3)
  })

  it('does not render content slots beyond the selected count', () => {
    const { container } = render(
      <ColumnLayoutBlock
        blockType="columnLayout"
        columnsCount="2"
        sideMargin="none"
        column1Blocks={[]}
        column2Blocks={[]}
        column3Blocks={[]}
        column4Blocks={[]}
        column5Blocks={[]}
        column6Blocks={[]}
      />,
    )

    expect(container.querySelector('[aria-label="Column layout"]')?.children).toHaveLength(2)
  })
})

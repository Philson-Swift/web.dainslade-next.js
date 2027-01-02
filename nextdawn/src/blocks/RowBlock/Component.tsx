import type { RowBlock as RowBlockProps } from '@/payload-types'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import React from 'react'

import { RowGrid } from './RowGrid'

export const RowBlock: React.FC<RowBlockProps> = ({ columns, sideMargin }) => {
  const rowColumns = columns || []
  if (rowColumns.length === 0) return null

  return (
    <RowGrid
      ariaLabel="Row layout"
      columnContents={rowColumns.map((column, index) => (
        <RenderBlocks key={column.id || index} blocks={column.blocks || []} insideRow />
      ))}
      sideMargin={sideMargin}
    />
  )
}

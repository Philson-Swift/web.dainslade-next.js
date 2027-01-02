import type { ColumnLayoutBlock as ColumnLayoutProps } from '@/payload-types'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import React from 'react'

import { RowGrid } from '../RowBlock/RowGrid'

export const ColumnLayoutBlock: React.FC<ColumnLayoutProps> = ({
  columnsCount,
  sideMargin,
  column1Blocks,
  column2Blocks,
  column3Blocks,
  column4Blocks,
  column5Blocks,
  column6Blocks,
}) => {
  const columnCount = Math.min(6, Math.max(1, Number(columnsCount) || 2))
  const columns = [
    column1Blocks,
    column2Blocks,
    column3Blocks,
    column4Blocks,
    column5Blocks,
    column6Blocks,
  ]

  return (
    <RowGrid
      ariaLabel="Column layout"
      columnContents={columns.slice(0, columnCount).map((blocks, index) => (
        <RenderBlocks key={index} blocks={blocks || []} insideRow />
      ))}
      sideMargin={sideMargin}
    />
  )
}

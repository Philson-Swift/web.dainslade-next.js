import type { RowBlock as RowBlockProps } from '@/payload-types'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { cn } from '@/utilities/ui'
import React from 'react'

const gridClasses: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4',
  5: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-5',
  6: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-6',
}

const marginClasses = {
  none: 'mx-0',
  small: 'mx-4',
  medium: 'mx-8',
  large: 'mx-16',
}

export const RowBlock: React.FC<RowBlockProps> = ({ columns, sideMargin }) => {
  const rowColumns = columns || []
  if (rowColumns.length === 0) return null

  return (
    <section
      className={cn(
        'grid gap-6',
        gridClasses[rowColumns.length] || gridClasses[6],
        marginClasses[sideMargin || 'medium'],
      )}
      aria-label="Row layout"
    >
      {rowColumns.map((column, index) => (
        <div className="min-w-0" key={column.id || index}>
          <RenderBlocks blocks={column.blocks || []} />
        </div>
      ))}
    </section>
  )
}

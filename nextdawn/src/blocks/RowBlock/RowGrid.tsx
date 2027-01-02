import { cn } from '@/utilities/ui'
import React from 'react'

type Props = {
  ariaLabel: string
  columnContents: React.ReactNode[]
  sideMargin?: 'none' | 'small' | 'medium' | 'large' | null
}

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

export const RowGrid: React.FC<Props> = ({ ariaLabel, columnContents, sideMargin = 'medium' }) => (
  <section
    className={cn(
      'grid items-start gap-6',
      gridClasses[columnContents.length] || gridClasses[6],
      marginClasses[sideMargin || 'medium'],
    )}
    aria-label={ariaLabel}
  >
    {columnContents.map((content, index) => (
      <div className="flex min-w-0 flex-col gap-8" key={index}>
        {content}
      </div>
    ))}
  </section>
)

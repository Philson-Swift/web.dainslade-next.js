import type { ImageTextSlideshowBlock as ImageTextSlideshowProps } from '@/payload-types'
import { ImageSlideshow } from './ImageSlideshow'
import RichText from '@/components/RichText'
import Link from 'next/link'
import React from 'react'
import { cn } from '@/utilities/ui'

const sideMarginClasses = {
  none: 'mx-0',
  small: 'mx-4',
  medium: 'mx-4 md:mx-8',
  large: 'mx-6 md:mx-16',
  xlarge: 'mx-8 md:mx-18',
  x2large: 'mx-10 md:mx-20',
  x3large: 'mx-12 md:mx-22',
}

export const ImageTextSlideshowBlock: React.FC<ImageTextSlideshowProps> = ({
  title,
  titleUrl,
  openInNewTab,
  sideMargin,
  images,
  bulkImages,
  content,
}) => {
  const slideshowImages = [
    ...(images || []).map((image) => image.media),
    ...(bulkImages || []),
  ]
    .filter((image): image is Exclude<typeof image, string | null> => typeof image === 'object')

  if (!title || !titleUrl || !content) return null

  return (
    <section className={cn('my-12', sideMarginClasses[sideMargin || 'medium'])}>
      <h2 className="mb-6 text-3xl font-semibold">
        <Link
          href={titleUrl}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'noopener noreferrer' : undefined}
          className="underline-offset-4 hover:underline"
        >
          {title}
        </Link>
      </h2>
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <ImageSlideshow images={slideshowImages} titleUrl={titleUrl} openInNewTab={openInNewTab} />
        <div className="min-w-0 md:top-24 md:self-start">
          <RichText data={content} enableGutter={false} className="mx-0 max-w-none" />
        </div>
      </div>
    </section>
  )
}

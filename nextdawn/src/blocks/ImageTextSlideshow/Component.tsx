import type { ImageTextSlideshowBlock as ImageTextSlideshowProps } from '@/payload-types'
import { ImageSlideshow } from './ImageSlideshow'
import RichText from '@/components/RichText'
import Link from 'next/link'
import React from 'react'
import { cn } from '@/utilities/ui'

type Props = ImageTextSlideshowProps & {
  insideRow?: boolean
}

const sideMarginClasses = {
  none: 'mx-0',
  small: 'mx-4',
  medium: 'mx-4 md:mx-8',
  large: 'mx-6 md:mx-16',
  xlarge: 'mx-6 md:mx-18',
  x2large: 'mx-6 md:mx-20',
  x3large: 'mx-6 md:mx-22',
}

export const ImageTextSlideshowBlock: React.FC<Props> = ({
  title,
  titleUrl,
  imageClickAction,
  openInNewTab,
  sideMargin,
  orientation,
  titlePosition,
  titleAlignment,
  images,
  bulkImages,
  content,
  insideRow,
}) => {
  const slideshowImages = [
    ...(images || []).map((image) => image.media),
    ...(bulkImages || []),
  ].filter((image): image is Exclude<typeof image, string | null> => typeof image === 'object')

  if (!title || !titleUrl) return null

  const titleHeading = (
    <h2
      className={cn(
        'mb-6 text-3xl font-semibold',
        titleAlignment === 'right' ? 'text-right' : 'text-left',
      )}
    >
      <Link
        href={titleUrl}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noopener noreferrer' : undefined}
        className="underline-offset-4 hover:underline"
      >
        {title}
      </Link>
    </h2>
  )

  return (
    <section
      className={cn(
        insideRow ? 'my-0 mx-0 w-full min-w-0' : 'my-12',
        !insideRow && sideMarginClasses[sideMargin || 'medium'],
        !content && 'w-full max-w-sm',
      )}
    >
      <div
        className={cn(
          content && 'grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
        )}
      >
        <div className={cn(content && orientation === 'textLeft' && 'md:order-2')}>
          {(!content || titlePosition !== 'text') && titleHeading}
          <ImageSlideshow
            images={slideshowImages}
            titleUrl={titleUrl}
            imageClickAction={imageClickAction}
            openInNewTab={openInNewTab}
          />
        </div>
        {content && (
          <div
            className={cn(
              'min-w-0 md:top-24 md:self-start',
              orientation === 'textLeft' && 'md:order-1',
            )}
          >
            {titlePosition === 'text' && titleHeading}
            <RichText data={content} enableGutter={false} className="mx-0 max-w-none" />
          </div>
        )}
      </div>
    </section>
  )
}

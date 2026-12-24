'use client'

import NextImage from 'next/image'
import React, { useEffect, useRef, useState } from 'react'

import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { getMediaUrl } from '@/utilities/getMediaUrl'

export type GalleryImage = {
  id?: string | null
  media: MediaType | string | number | null
  caption?: string | null
}

type Props = {
  title?: string | null
  columns?: '1' | '2' | '3' | '4' | '5' | null
  limit?: number | null
  images?: GalleryImage[] | null
  className?: string
}

const columnClasses = {
  '1': 'columns-1',
  '2': 'columns-1 sm:columns-2',
  '3': 'columns-1 sm:columns-2 lg:columns-3',
  '4': 'columns-1 sm:columns-2 lg:columns-3 xl:columns-4',
  '5': 'columns-1 sm:columns-2 lg:columns-3 xl:columns-5',
}

export const ImageGallery: React.FC<Props> = ({
  title,
  columns = '3',
  limit = 12,
  images,
  className,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [pageState, setPageState] = useState(1)

  const validImages = (images || []).filter(
    (image): image is GalleryImage & { media: MediaType } =>
      typeof image.media === 'object' && image.media !== null,
  )

  useEffect(() => {
    if (activeIndex === null) return

    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [activeIndex])

  useEffect(() => {
    return () => {
      if (dialogRef.current?.open) dialogRef.current.close()
    }
  }, [])

  useEffect(() => {
    if (activeIndex === null) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setActiveIndex((index) =>
          index === null ? null : (index - 1 + validImages.length) % validImages.length,
        )
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        setActiveIndex((index) =>
          index === null ? null : (index + 1) % validImages.length,
        )
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeIndex, validImages.length])

  if (validImages.length === 0) return null

  const pageSize = Number.isFinite(limit) && limit && limit > 0 ? Math.floor(limit) : 12
  const totalPages = Math.ceil(validImages.length / pageSize)
  const currentPage = Math.min(pageState, totalPages)
  const firstImageIndex = (currentPage - 1) * pageSize
  const visibleImages = validImages.slice(firstImageIndex, firstImageIndex + pageSize)
  const activeImage = activeIndex === null ? null : validImages[activeIndex]

  const closeLightbox = () => {
    dialogRef.current?.close()
    setActiveIndex(null)
  }

  const showPrevious = () => {
    setActiveIndex((index) =>
      index === null ? null : (index - 1 + validImages.length) % validImages.length,
    )
  }

  const showNext = () => {
    setActiveIndex((index) =>
      index === null ? null : (index + 1) % validImages.length,
    )
  }

  return (
    <section className={cn('w-full', className)} aria-label={title || 'Image gallery'}>
      {title && <h2 className="mb-6 text-2xl font-semibold">{title}</h2>}

      <div className={cn('gap-4', columnClasses[columns || '3'])}>
        {visibleImages.map((item, index) => {
          const imageIndex = firstImageIndex + index
          const media = item.media
          const alt = media.alt || item.caption || `Gallery image ${imageIndex + 1}`
          const src = getMediaUrl(media.url, media.updatedAt)

          if (!src) return null

          return (
            <figure
              key={item.id || media.id || imageIndex}
              className="mb-4 break-inside-avoid overflow-hidden rounded-xl bg-muted"
            >
              <button
                type="button"
                className="group relative block w-full overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
                onClick={() => setActiveIndex(imageIndex)}
                aria-label={`Open ${alt} in lightbox`}
              >
                <NextImage
                  src={src}
                  alt={alt}
                  width={media.width || 1200}
                  height={media.height || 800}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              {item.caption && (
                <figcaption className="px-3 py-2 text-sm text-muted-foreground">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          )
        })}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Gallery pagination"
          className="mt-8 flex items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={() => setPageState(currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded-md border border-border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous gallery page"
          >
            Previous
          </button>
          <span aria-live="polite" className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPageState(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="rounded-md border border-border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next gallery page"
          >
            Next
          </button>
        </nav>
      )}

      <dialog
        ref={dialogRef}
        className="m-auto max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border-0 bg-black/95 p-0 text-white backdrop:bg-black/40"
        onClose={() => setActiveIndex(null)}
        onCancel={() => setActiveIndex(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeLightbox()
        }}
        aria-label="Image lightbox"
      >
        {activeImage && (
          <div className="relative flex h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-7xl items-center justify-center pb-12">
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute right-3 top-3 z-20 rounded-full bg-black/70 px-3 py-2 text-sm focus-visible:outline-2"
              aria-label="Close lightbox"
            >
              X
            </button>
            <button
              type="button"
              onClick={showPrevious}
              className="absolute left-3 z-20 rounded-full bg-black/70 px-4 py-3 text-2xl focus-visible:outline-2"
              aria-label="Previous image"
            >
              ‹
            </button>
            <NextImage
              src={getMediaUrl(activeImage.media.url, activeImage.media.updatedAt)}
              alt={activeImage.media.alt || activeImage.caption || 'Gallery image'}
              width={activeImage.media.width || 1920}
              height={activeImage.media.height || 1080}
              sizes="100vw"
              className="max-h-[calc(100vh-9rem)] max-w-[calc(100vw-8rem)] object-contain"
            />
            <button
              type="button"
              onClick={showNext}
              className="absolute right-3 z-20 rounded-full bg-black/70 px-4 py-3 text-2xl focus-visible:outline-2"
              aria-label="Next image"
            >
              ›
            </button>
            {activeImage.caption && (
              <p className="absolute bottom-14 left-1/2 max-w-[80%] -translate-x-1/2 rounded-md bg-black/70 px-3 py-2 text-center text-sm">
                {activeImage.caption}
              </p>
            )}
            <nav
              aria-label="Lightbox image navigation"
              className="absolute bottom-4 left-1/2 flex max-w-[90%] -translate-x-1/2 items-center gap-2 overflow-x-auto px-2 py-1"
            >
              {validImages.map((image, index) => (
                <button
                  key={image.id || image.media.id || index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Go to image ${index + 1}`}
                  aria-current={activeIndex === index ? 'true' : undefined}
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 rounded-full border-2 border-white/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                    activeIndex === index
                      ? 'w-9 border-[#F1F1F1] bg-[#F1F1F1]'
                      : 'bg-transparent hover:border-white',
                  )}
                />
              ))}
            </nav>
          </div>
        )}
      </dialog>
    </section>
  )
}

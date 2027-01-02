'use client'

import NextImage from 'next/image'
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'

import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { getRichTextPlainText } from '@/utilities/getRichTextPlainText'

type Props = {
  images: MediaType[]
  titleUrl: string
  imageClickAction?: 'link' | 'lightbox' | null
  openInNewTab?: boolean | null
}

export const ImageSlideshow: React.FC<Props> = ({
  images,
  titleUrl,
  imageClickAction = 'link',
  openInNewTab,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const slides = images.filter((image) => Boolean(image.url))

  useEffect(() => {
    if (lightboxIndex === null) return

    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [lightboxIndex])

  useEffect(() => {
    return () => {
      if (dialogRef.current?.open) dialogRef.current.close()
    }
  }, [])

  useEffect(() => {
    if (lightboxIndex === null) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setLightboxIndex((index) =>
          index === null ? null : (index - 1 + slides.length) % slides.length,
        )
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        setLightboxIndex((index) => (index === null ? null : (index + 1) % slides.length))
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxIndex, slides.length])

  useEffect(() => {
    if (slides.length < 2 || isHovered || hasFocus) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length)
    }, 5000)

    return () => window.clearInterval(interval)
  }, [hasFocus, isHovered, slides.length])

  if (slides.length === 0) return null

  const currentIndex = activeIndex % slides.length
  const caption = getRichTextPlainText(slides[currentIndex].caption)
  const lightboxImage = lightboxIndex === null ? null : slides[lightboxIndex]
  const lightboxCaption = getRichTextPlainText(lightboxImage?.caption)

  const closeLightbox = () => {
    dialogRef.current?.close()
    setLightboxIndex(null)
  }

  const showPrevious = () => {
    setLightboxIndex((index) =>
      index === null ? null : (index - 1 + slides.length) % slides.length,
    )
  }

  const showNext = () => {
    setLightboxIndex((index) => (index === null ? null : (index + 1) % slides.length))
  }

  const slideshowFrame = (
    <div className="relative aspect-[3/4] scale-90 overflow-hidden rounded-lg bg-muted">
      <div
        data-testid="slideshow-track"
        className="absolute inset-0 flex transition-transform duration-500 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((image, index) => (
          <div
            key={image.id || index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            aria-hidden={index !== currentIndex}
            className="relative h-full w-full shrink-0"
          >
            <NextImage
              src={getMediaUrl(image.url, image.updatedAt)}
              alt={image.alt || `Slideshow image ${index + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div
      role="region"
      aria-label="Image slideshow"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHasFocus(false)
        }
      }}
    >
      {imageClickAction === 'lightbox' ? (
        <button
          type="button"
          onClick={() => setLightboxIndex(currentIndex)}
          className="block w-full cursor-zoom-in border-0 bg-transparent p-0"
          aria-label={`Open ${slides[currentIndex].alt || `image ${currentIndex + 1}`} in lightbox`}
        >
          {slideshowFrame}
        </button>
      ) : (
        <Link
          href={titleUrl}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'noopener noreferrer' : undefined}
          className="block cursor-pointer"
          aria-label={slides[currentIndex].alt || `Open slideshow image ${currentIndex + 1}`}
        >
          {slideshowFrame}
        </Link>
      )}
      {slides.length > 1 && (
        <nav
          aria-label="Slideshow image navigation"
          className="mt-3 flex items-center justify-center gap-2"
        >
          {slides.map((image, index) => (
            <button
              key={image.id || index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1}`}
              aria-current={currentIndex === index ? 'true' : undefined}
              className={cn(
                'h-3 w-3 shrink-0 rounded-full border-2 border-muted-foreground/70 transition-all focus-visible:outline-2 focus-visible:outline-offset-2',
                currentIndex === index
                  ? 'w-8 border-primary bg-primary'
                  : 'bg-transparent hover:border-foreground',
              )}
            />
          ))}
        </nav>
      )}
      {caption && <div className="mt-3 text-sm text-muted-foreground">{caption}</div>}
      {imageClickAction === 'lightbox' && (
        <dialog
          ref={dialogRef}
          className="m-auto max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border-0 bg-black/95 p-0 text-white backdrop:bg-black/40"
          onClose={() => setLightboxIndex(null)}
          onCancel={() => setLightboxIndex(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox()
          }}
          aria-label="Image lightbox"
        >
          {lightboxImage && (
            <div className="relative flex h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-7xl items-center justify-center pb-12">
              <button
                type="button"
                onClick={closeLightbox}
                className="absolute right-3 top-3 z-20 rounded-full bg-black/70 px-3 py-2 text-sm focus-visible:outline-2"
                aria-label="Close lightbox"
              >
                X
              </button>
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={showPrevious}
                  className="absolute left-3 z-20 rounded-full bg-black/70 px-4 py-3 text-2xl focus-visible:outline-2"
                  aria-label="Previous image"
                >
                  ‹
                </button>
              )}
              <NextImage
                src={getMediaUrl(lightboxImage.url, lightboxImage.updatedAt)}
                alt={lightboxImage.alt || 'Slideshow image'}
                width={lightboxImage.width || 1920}
                height={lightboxImage.height || 1080}
                sizes="100vw"
                className="max-h-[calc(100vh-9rem)] max-w-[calc(100vw-8rem)] object-contain"
              />
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  className="absolute right-3 z-20 rounded-full bg-black/70 px-4 py-3 text-2xl focus-visible:outline-2"
                  aria-label="Next image"
                >
                  ›
                </button>
              )}
              {lightboxCaption && (
                <p className="absolute bottom-14 left-1/2 max-w-[80%] -translate-x-1/2 rounded-md bg-black/70 px-3 py-2 text-center text-sm">
                  {lightboxCaption}
                </p>
              )}
              {slides.length > 1 && (
                <nav
                  aria-label="Lightbox image navigation"
                  className="absolute bottom-4 left-1/2 flex max-w-[90%] -translate-x-1/2 items-center gap-2 overflow-x-auto px-2 py-1"
                >
                  {slides.map((image, index) => (
                    <button
                      key={image.id || index}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`Go to image ${index + 1}`}
                      aria-current={lightboxIndex === index ? 'true' : undefined}
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 rounded-full border-2 border-white/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                        lightboxIndex === index
                          ? 'w-9 border-[#F1F1F1] bg-[#F1F1F1]'
                          : 'bg-transparent hover:border-white',
                      )}
                    />
                  ))}
                </nav>
              )}
            </div>
          )}
        </dialog>
      )}
    </div>
  )
}

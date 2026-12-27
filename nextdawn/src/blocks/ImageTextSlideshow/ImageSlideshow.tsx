'use client'

import NextImage from 'next/image'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { getRichTextPlainText } from '@/utilities/getRichTextPlainText'

type Props = {
  images: MediaType[]
  titleUrl: string
  openInNewTab?: boolean | null
}

export const ImageSlideshow: React.FC<Props> = ({ images, titleUrl, openInNewTab }) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const slides = images.filter((image) => Boolean(image.url))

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
      <Link
        href={titleUrl}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noopener noreferrer' : undefined}
        className="block cursor-pointer"
        aria-label={slides[currentIndex].alt || `Open slideshow image ${currentIndex + 1}`}
      >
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
      </Link>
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
      {caption && (
        <div className="mt-3 text-sm text-muted-foreground">
          {caption}
        </div>
      )}
    </div>
  )
}

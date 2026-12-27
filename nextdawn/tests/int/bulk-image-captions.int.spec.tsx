import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ImageSlideshow } from '@/blocks/ImageTextSlideshow/ImageSlideshow'
import { ImageGallery } from '@/components/ImageGallery'
import type { Media } from '@/payload-types'

vi.mock('next/image', () => ({
  default: ({ alt, fill: _fill, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} />
  ),
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

const caption = (text: string): NonNullable<Media['caption']> => ({
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [{ type: 'text', version: 1, text }],
      },
    ],
    direction: null,
    format: '',
    indent: 0,
    version: 1,
  },
})

const media = (id: string, captionText: string): Media => ({
  id,
  alt: `${id} alt`,
  caption: caption(captionText),
  url: `/${id}.jpg`,
  width: 800,
  height: 600,
  filename: `${id}.jpg`,
  mimeType: 'image/jpeg',
  filesize: 1,
  createdAt: '',
  updatedAt: '',
})

describe('captions on bulk media', () => {
  it('uses the Media caption for gallery images unless a gallery caption overrides it', () => {
    render(
      <ImageGallery
        columns="3"
        images={[
          { media: media('bulk-image', 'Media caption') },
          { media: media('individual-image', 'Hidden media caption'), caption: 'Gallery caption' },
        ]}
      />,
    )

    expect(screen.getByText(/Media caption/)).toBeTruthy()
    expect(screen.getByText('Gallery caption')).toBeTruthy()
    expect(screen.queryByText(/Hidden media caption/)).toBeNull()
  })

  it('updates the slideshow caption when the active bulk image changes', () => {
    render(
      <ImageSlideshow
        images={[media('first', 'First media caption'), media('second', 'Second media caption')]}
        titleUrl="/gallery"
      />,
    )

    expect(screen.getByText(/First media caption/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Show image 2' }))
    expect(screen.getByText(/Second media caption/)).toBeTruthy()
  })
})

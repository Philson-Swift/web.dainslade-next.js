import React from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ImageTextSlideshowBlock } from '@/blocks/ImageTextSlideshow/Component'
import { ImageSlideshow } from '@/blocks/ImageTextSlideshow/ImageSlideshow'

vi.mock('next/image', () => ({
  default: ({
    alt,
    fill: _fill,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }) => (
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

vi.mock('@/components/RichText', () => ({
  default: () => <div>Slideshow text</div>,
}))

const images = [
  {
    id: '1',
    alt: 'First slide',
    url: '/media/first.jpg',
    width: 1200,
    height: 800,
    filename: 'first.jpg',
    mimeType: 'image/jpeg',
    filesize: 100,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: '2',
    alt: 'Second slide',
    url: '/media/second.jpg',
    width: 800,
    height: 1200,
    filename: 'second.jpg',
    mimeType: 'image/jpeg',
    filesize: 100,
    createdAt: '',
    updatedAt: '',
  },
]

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('ImageSlideshow', () => {
  it('changes the displayed image when an indicator is selected', () => {
    const { getByTestId } = render(
      <ImageSlideshow images={images} titleUrl="https://example.com/gallery" openInNewTab />,
    )

    expect(screen.getByRole('img', { name: 'First slide' })).toBeTruthy()
    const imageLink = screen.getByRole('link', { name: 'First slide' })
    expect(imageLink.getAttribute('href')).toBe('https://example.com/gallery')
    expect(imageLink.getAttribute('target')).toBe('_blank')
    fireEvent.click(screen.getByRole('button', { name: 'Show image 2' }))
    expect(screen.getByRole('img', { name: 'Second slide' })).toBeTruthy()
    expect(getByTestId('slideshow-track').getAttribute('style')).toContain('translateX(-100%)')
    expect(screen.getByRole('button', { name: 'Show image 2' }).getAttribute('aria-current')).toBe(
      'true',
    )
    expect(imageLink.contains(screen.getByRole('button', { name: 'Show image 2' }))).toBe(false)
  })

  it('automatically advances and pauses while hovered', () => {
    vi.useFakeTimers()
    render(<ImageSlideshow images={images} titleUrl="https://example.com/gallery" />)

    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByRole('img', { name: 'Second slide' })).toBeTruthy()

    fireEvent.mouseEnter(screen.getByRole('region', { name: 'Image slideshow' }))
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByRole('img', { name: 'Second slide' })).toBeTruthy()
  })

  it('appends bulk-selected media after individual slideshow images', () => {
    render(
      <ImageTextSlideshowBlock
        blockType="imageTextSlideshow"
        title="Gallery"
        titleUrl="/gallery"
        sideMargin="medium"
        images={[{ media: images[0] }]}
        bulkImages={[images[1]]}
        content={{
          root: {
            type: 'root',
            children: [],
            direction: null,
            format: '',
            indent: 0,
            version: 1,
          },
        }}
      />,
    )

    const slideshowImages = screen.getAllByRole('img')
    expect(slideshowImages).toHaveLength(2)
    expect(slideshowImages[0].getAttribute('alt')).toBe('First slide')
    expect(slideshowImages[1].getAttribute('alt')).toBe('Second slide')
  })
})

import React from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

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

beforeAll(() => {
  HTMLDialogElement.prototype.showModal =
    HTMLDialogElement.prototype.showModal ||
    function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
  HTMLDialogElement.prototype.close =
    HTMLDialogElement.prototype.close ||
    function (this: HTMLDialogElement) {
      this.removeAttribute('open')
    }
})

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
    expect(imageLink.contains(screen.getByRole('img', { name: 'First slide' }))).toBe(true)
    expect(imageLink.getAttribute('target')).toBe('_blank')
    fireEvent.click(screen.getByRole('button', { name: 'Show image 2' }))
    expect(screen.getByRole('img', { name: 'Second slide' })).toBeTruthy()
    expect(imageLink.getAttribute('href')).toBe('https://example.com/gallery')
    expect(
      imageLink.contains(screen.getByRole('img', { name: 'Second slide', hidden: true })),
    ).toBe(true)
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

  it('opens the current image in a lightbox with image navigation', () => {
    render(<ImageSlideshow images={images} titleUrl="/gallery" imageClickAction="lightbox" />)

    fireEvent.click(screen.getByRole('button', { name: 'Open First slide in lightbox' }))
    const dialog = screen.getByRole('dialog', { name: 'Image lightbox' })
    expect(dialog).toBeTruthy()
    expect(within(dialog).getByRole('img', { name: 'First slide' })).toBeTruthy()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Next image' }))
    expect(within(dialog).getByRole('img', { name: 'Second slide' })).toBeTruthy()
    expect(
      within(dialog).getByRole('button', { name: 'Go to image 2' }).getAttribute('aria-current'),
    ).toBe('true')

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(within(dialog).getByRole('img', { name: 'First slide' })).toBeTruthy()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Go to image 2' }))
    expect(within(dialog).getByRole('img', { name: 'Second slide' })).toBeTruthy()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close lightbox' }))
    expect(dialog.hasAttribute('open')).toBe(false)
  })

  it('appends bulk-selected media after individual slideshow images', () => {
    render(
      <ImageTextSlideshowBlock
        blockType="imageTextSlideshow"
        title="Gallery"
        titleUrl="/gallery"
        sideMargin="medium"
        imageClickAction="link"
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

    const heading = screen.getByRole('heading', { name: 'Gallery' })
    const contentLayout = heading.closest('section')?.firstElementChild as HTMLElement
    expect(heading.parentElement).toBe(contentLayout.children[0])
    expect(heading.className).toContain('text-left')
    expect(contentLayout.children[0].className).not.toContain('md:order-2')
    expect(contentLayout.children[1].className).not.toContain('md:order-1')
    expect(
      screen.getByRole('heading', { name: 'Gallery' }).closest('section')?.className,
    ).not.toContain('max-w-sm')
    const slideshowImages = screen.getAllByRole('img', { hidden: true })
    expect(slideshowImages).toHaveLength(2)
    expect(slideshowImages[0].getAttribute('alt')).toBe('First slide')
    expect(slideshowImages[1].getAttribute('alt')).toBe('Second slide')
  })

  it('renders the slideshow without text when no text content is provided', () => {
    render(
      <ImageTextSlideshowBlock
        blockType="imageTextSlideshow"
        title="Gallery"
        titleUrl="/gallery"
        sideMargin="medium"
        imageClickAction="link"
        images={[{ media: images[0] }]}
      />,
    )

    expect(screen.getByRole('img', { name: 'First slide' })).toBeTruthy()
    expect(screen.queryByText('Slideshow text')).toBeNull()
    expect(
      screen.getByRole('heading', { name: 'Gallery' }).closest('section')?.className,
    ).toContain('max-w-sm')
  })

  it('places the text before the slideshow when text-left orientation is selected', () => {
    render(
      <ImageTextSlideshowBlock
        blockType="imageTextSlideshow"
        title="Gallery"
        titleUrl="/gallery"
        sideMargin="medium"
        imageClickAction="link"
        orientation="textLeft"
        titlePosition="text"
        titleAlignment="right"
        images={[{ media: images[0] }]}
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

    const heading = screen.getByRole('heading', { name: 'Gallery' })
    const contentLayout = heading.closest('section')?.firstElementChild as HTMLElement
    expect(heading.parentElement).toBe(contentLayout.children[1])
    expect(heading.className).toContain('text-right')
    expect(contentLayout.children[0].className).toContain('md:order-2')
    expect(contentLayout.children[1].className).toContain('md:order-1')
  })

  it('removes its standalone gutters when rendered inside a row', () => {
    render(
      <ImageTextSlideshowBlock
        blockType="imageTextSlideshow"
        title="Gallery"
        titleUrl="/gallery"
        sideMargin="large"
        imageClickAction="link"
        images={[{ media: images[0] }]}
        insideRow
      />,
    )

    const section = screen.getByRole('heading', { name: 'Gallery' }).closest('section')
    expect(section?.className).toContain('my-0')
    expect(section?.className).toContain('mx-0')
    expect(section?.className).not.toContain('mx-6')
  })
})

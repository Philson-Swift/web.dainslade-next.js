import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { ImageGallery } from '@/components/ImageGallery'

vi.mock('next/image', () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} />
  ),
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

describe('ImageGallery', () => {
  it('renders images and opens one in the lightbox', () => {
    render(
      <ImageGallery
        columns="3"
        images={[
          {
            media: {
              id: '1',
              alt: 'First image',
              url: '/media/first.jpg',
              width: 1200,
              height: 800,
              filename: 'first.jpg',
              mimeType: 'image/jpeg',
              filesize: 100,
              createdAt: '',
              updatedAt: '',
            },
          },
          {
            media: {
              id: '2',
              alt: 'Second image',
              url: '/media/second.jpg',
              width: 800,
              height: 1200,
              filename: 'second.jpg',
              mimeType: 'image/jpeg',
              filesize: 100,
              createdAt: '',
              updatedAt: '',
            },
          },
        ]}
      />,
    )

    const imageButtons = screen.getAllByRole('button', { name: /Open .* in lightbox/i })
    expect(imageButtons).toHaveLength(2)

    fireEvent.click(imageButtons[1])

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Previous image' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Next image' })).toBeTruthy()
  })

  it('navigates with the arrows and keyboard', () => {
    render(
      <ImageGallery
        columns="3"
        images={[
          {
            media: {
              id: '1',
              alt: 'First image',
              url: '/media/first.jpg',
              width: 1200,
              height: 800,
              filename: 'first.jpg',
              mimeType: 'image/jpeg',
              filesize: 100,
              createdAt: '',
              updatedAt: '',
            },
          },
          {
            media: {
              id: '2',
              alt: 'Second image',
              url: '/media/second.jpg',
              width: 800,
              height: 1200,
              filename: 'second.jpg',
              mimeType: 'image/jpeg',
              filesize: 100,
              createdAt: '',
              updatedAt: '',
            },
          },
        ]}
      />,
    )

    fireEvent.click(screen.getAllByRole('button', { name: /Open .* in lightbox/i })[0])

    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next image' }))
    expect(within(dialog).getByRole('img', { name: 'Second image' })).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Go to image 2' }).getAttribute('aria-current')).toBe(
      'true',
    )

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(within(dialog).getByRole('img', { name: 'First image' })).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Go to image 1' }).getAttribute('aria-current')).toBe(
      'true',
    )

    fireEvent.click(within(dialog).getByRole('button', { name: 'Go to image 2' }))
    expect(within(dialog).getByRole('img', { name: 'Second image' })).toBeTruthy()
  })

  it('paginates gallery images using the configured page limit', () => {
    const { container } = render(
      <ImageGallery
        columns="3"
        limit={2}
        images={[
          {
            media: {
              id: '1',
              alt: 'First image',
              url: '/media/first.jpg',
              width: 1200,
              height: 800,
              filename: 'first.jpg',
              mimeType: 'image/jpeg',
              filesize: 100,
              createdAt: '',
              updatedAt: '',
            },
          },
          {
            media: {
              id: '2',
              alt: 'Second image',
              url: '/media/second.jpg',
              width: 800,
              height: 1200,
              filename: 'second.jpg',
              mimeType: 'image/jpeg',
              filesize: 100,
              createdAt: '',
              updatedAt: '',
            },
          },
          {
            media: {
              id: '3',
              alt: 'Third image',
              url: '/media/third.jpg',
              width: 1200,
              height: 800,
              filename: 'third.jpg',
              mimeType: 'image/jpeg',
              filesize: 100,
              createdAt: '',
              updatedAt: '',
            },
          },
        ]}
      />,
    )

    const gallery = within(container)
    expect(gallery.getAllByRole('button', { name: /Open .* in lightbox/i })).toHaveLength(2)
    expect(gallery.getByText('Page 1 of 2')).toBeTruthy()

    fireEvent.click(gallery.getByRole('button', { name: 'Next gallery page' }))

    expect(gallery.getAllByRole('button', { name: /Open .* in lightbox/i })).toHaveLength(1)
    fireEvent.click(gallery.getByRole('button', { name: 'Open Third image in lightbox' }))

    const dialog = gallery.getByRole('dialog')
    expect(within(dialog).getByRole('img', { name: 'Third image' })).toBeTruthy()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Previous image' }))
    expect(within(dialog).getByRole('img', { name: 'Second image' })).toBeTruthy()
  })
})

import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ImageGallery } from '@/components/ImageGallery'
import type { Media } from '@/payload-types'

vi.mock('next/image', () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} />
  ),
}))

const media = (id: string, tags: string[]): Media => ({
  id,
  alt: id,
  tags,
  url: `/${id}.jpg`,
  width: 800,
  height: 600,
  filename: `${id}.jpg`,
  mimeType: 'image/jpeg',
  filesize: 1,
  createdAt: '',
  updatedAt: '',
})

describe('ImageGallery filters', () => {
  it('combines checked tags and selected dropdown values with AND', () => {
    render(
      <ImageGallery
        columns="3"
        filters={[
          { id: 'featured', label: 'Featured', filterType: 'checkbox', tag: 'featured' },
          {
            id: 'category',
            label: 'Category',
            filterType: 'dropdown',
            options: [
              { id: 'nature', label: 'Nature', tag: 'nature' },
              { id: 'portrait', label: 'Portrait', tag: 'portrait' },
            ],
          },
        ]}
        images={[
          { media: media('featured-nature', ['featured', 'nature']) },
          { media: media('featured-portrait', ['featured', 'portrait']) },
          { media: media('nature', ['nature']) },
        ]}
      />,
    )

    const getImageButtons = () => screen.getAllByRole('button', { name: /Open .* in lightbox/i })
    expect(getImageButtons()).toHaveLength(3)

    fireEvent.click(screen.getByRole('checkbox', { name: 'Featured' }))
    expect(getImageButtons()).toHaveLength(2)

    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'nature' } })
    expect(getImageButtons()).toHaveLength(1)
    expect(getImageButtons()[0].getAttribute('aria-label')).toBe(
      'Open featured-nature in lightbox',
    )

    fireEvent.click(screen.getByRole('checkbox', { name: 'Featured' }))
    expect(getImageButtons()).toHaveLength(2)
  })
})

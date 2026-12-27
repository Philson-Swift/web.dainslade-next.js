import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { GalleryBlock } from '@/blocks/GalleryBlock/Component'
import type { GalleryImage } from '@/components/ImageGallery'
import type { Media } from '@/payload-types'

vi.mock('@/components/ImageGallery', () => ({
  ImageGallery: ({ images }: { images: GalleryImage[] }) => (
    <ol>
      {images.map((image, index) => (
        <li key={index}>
          {typeof image.media === 'object' && image.media !== null ? image.media.id : image.media}:
          {image.caption || ''}
        </li>
      ))}
    </ol>
  ),
}))

const media = (id: string): Media => ({
  id,
  alt: id,
  url: `/${id}.jpg`,
  width: 800,
  height: 600,
  filename: `${id}.jpg`,
  mimeType: 'image/jpeg',
  filesize: 1,
  createdAt: '',
  updatedAt: '',
})

describe('GalleryBlock', () => {
  it('keeps individual captions and appends bulk-selected media in order', () => {
    render(
      <GalleryBlock
        blockType="gallery"
        columns="3"
        limit={12}
        images={[{ media: media('individual'), caption: 'A caption' }]}
        bulkImages={[media('bulk-one'), media('bulk-two')]}
      />,
    )

    expect(screen.getByRole('list').textContent).toBe(
      'individual:A captionbulk-one:bulk-two:',
    )
  })
})

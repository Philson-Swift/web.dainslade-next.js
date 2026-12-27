import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ImageLinkGalleryBlock } from '@/blocks/ImageLinkGallery/Component'
import type { Media } from '@/payload-types'

vi.mock('next/image', () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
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

const media = (id: string): Media => ({
  id,
  alt: `${id} alt`,
  url: `/${id}.jpg`,
  width: 800,
  height: 600,
  filename: `${id}.jpg`,
  mimeType: 'image/jpeg',
  filesize: 1,
  createdAt: '',
  updatedAt: '',
})

describe('ImageLinkGalleryBlock', () => {
  it('links individual and bulk images to their configured destinations without a lightbox', () => {
    const bulkImage = media('bulk')

    render(
      <ImageLinkGalleryBlock
        blockType="imageLinkGallery"
        columns="3"
        limit={12}
        images={[
          {
            media: media('individual'),
            link: { type: 'custom', url: '/pages/individual' },
          },
        ]}
        bulkImages={[bulkImage]}
        bulkImageLinks={[
          {
            media: bulkImage,
            link: { type: 'custom', url: '/pages/bulk', newTab: true },
          },
        ]}
      />,
    )

    const individualLink = screen.getByRole('link', { name: 'individual alt' })
    expect(individualLink.getAttribute('href')).toBe('/pages/individual')

    const bulkLink = screen.getByRole('link', { name: 'bulk alt' })
    expect(bulkLink.getAttribute('href')).toBe('/pages/bulk')
    expect(bulkLink.getAttribute('target')).toBe('_blank')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

import type { ImageLinkGalleryBlock as ImageLinkGalleryProps } from '@/payload-types'
import { ImageGallery, type GalleryImage } from '@/components/ImageGallery'
import type { Media } from '@/payload-types'

type Props = ImageLinkGalleryProps & {
  className?: string
}

const getMediaId = (media: string | Media) => (typeof media === 'string' ? media : media.id)

export const ImageLinkGalleryBlock: React.FC<Props> = ({
  title,
  columns,
  limit,
  bulkImages,
  bulkImageLinks,
  images,
  filters,
  className,
}) => {
  const bulkLinksByMediaId = new Map(
    (bulkImageLinks || []).map(({ media, link }) => [getMediaId(media), link] as const),
  )

  const galleryImages: GalleryImage[] = [
    ...(images || []).map((image) => ({
      media: image.media,
      caption: image.caption,
      link: image.link,
    })),
    ...(bulkImages || []).map((media) => ({
      media,
      link: bulkLinksByMediaId.get(getMediaId(media)),
    })),
  ]

  return (
    <ImageGallery
      title={title}
      columns={columns}
      limit={limit}
      filters={filters}
      images={galleryImages}
      interaction="link"
      className={className || 'container'}
    />
  )
}

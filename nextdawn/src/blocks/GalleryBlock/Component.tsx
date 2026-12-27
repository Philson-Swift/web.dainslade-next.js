import type { GalleryBlock as GalleryBlockProps } from '@/payload-types'
import { ImageGallery } from '@/components/ImageGallery'

type Props = GalleryBlockProps & {
  className?: string
}

export const GalleryBlock: React.FC<Props> = (props) => {
  return (
    <ImageGallery
      title={props.title}
      columns={props.columns}
      limit={props.limit}
      filters={props.filters}
      images={[
        ...(props.images || []),
        ...(props.bulkImages || []).map((media) => ({ media })),
      ]}
      className={props.className || 'container'}
    />
  )
}

import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { GalleryBlock } from '@/blocks/GalleryBlock/Component'
import { RowBlock } from '@/blocks/RowBlock/Component'
import { ColumnLayoutBlock } from '@/blocks/ColumnLayout/Component'
import { ImageTextSlideshowBlock } from '@/blocks/ImageTextSlideshow/Component'
import { ImageLinkGalleryBlock } from '@/blocks/ImageLinkGallery/Component'
import { HtmlEmbedBlock } from '@/blocks/HtmlEmbed/Component'

const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  gallery: GalleryBlock,
  imageLinkGallery: ImageLinkGalleryBlock,
  row: RowBlock,
  columnLayout: ColumnLayoutBlock,
  imageTextSlideshow: ImageTextSlideshowBlock,
  htmlEmbed: HtmlEmbedBlock,
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
  insideRow?: boolean
}> = (props) => {
  const { blocks, insideRow = false } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              const rowGutterProps =
                insideRow && (blockType === 'content' || blockType === 'imageTextSlideshow')
                  ? { insideRow: true }
                  : {}

              return (
                <div className={insideRow ? 'min-w-0' : 'my-16'} key={index}>
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} disableInnerContainer {...rowGutterProps} />
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}

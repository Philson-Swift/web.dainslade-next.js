'use client'

import { toast, useListQuery } from '@payloadcms/ui'
import { useEffect } from 'react'

import { combineMediaFilterGroupsWithAnd } from '@/collections/mediaTags'

const MediaFilterGroupsAnd: React.FC = () => {
  const { collectionSlug, handleWhereChange, query } = useListQuery()

  useEffect(() => {
    if (collectionSlug !== 'media' || !query.where || !handleWhereChange) return

    const combinedWhere = combineMediaFilterGroupsWithAnd(query.where)
    if (combinedWhere === query.where) return

    void handleWhereChange(combinedWhere).catch(() => {
      toast.error('Unable to combine Media filter groups. Please refresh and try again.')
    })
  }, [collectionSlug, handleWhereChange, query.where])

  return null
}

export default MediaFilterGroupsAnd

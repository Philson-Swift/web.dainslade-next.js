import type { PayloadRequest, Where } from 'payload'

const hasMultiValueTagEquals = (where: Where): boolean =>
  Object.entries(where).some(([field, value]) => {
    if ((field === 'and' || field === 'or') && Array.isArray(value)) {
      return value.some(hasMultiValueTagEquals)
    }

    return field === 'tags' && !Array.isArray(value) && Array.isArray(value.equals)
  })

export const isBulkMediaUpdateRequest = (
  req: Pick<PayloadRequest, 'method' | 'query' | 'routeParams'>,
): boolean =>
  req.method?.toUpperCase() === 'PATCH' &&
  req.routeParams?.id === undefined &&
  req.query.where !== undefined

export const combineMediaFilterGroupsWithAnd = (where: Where): Where => {
  if (!Array.isArray(where.or) || where.or.length < 2 || !where.or.some(hasMultiValueTagEquals)) {
    return where
  }

  const conditions = where.or.flatMap((group) => (Array.isArray(group.and) ? group.and : [group]))

  return {
    ...where,
    or: [{ and: conditions }],
  }
}

export const normalizeMediaTagFilter = (where: Where): Where => {
  const conditions: Where[] = []

  for (const [field, value] of Object.entries(where)) {
    if (field === 'or' && Array.isArray(value) && value.some(hasMultiValueTagEquals)) {
      conditions.push(
        ...value.flatMap((group) => {
          const normalizedGroup = normalizeMediaTagFilter(group)
          return Array.isArray(normalizedGroup.and) ? normalizedGroup.and : [normalizedGroup]
        }),
      )
      continue
    }

    if ((field === 'and' || field === 'or') && Array.isArray(value)) {
      conditions.push({ [field]: value.map(normalizeMediaTagFilter) })
      continue
    }

    if (field === 'tags' && !Array.isArray(value) && Array.isArray(value.equals)) {
      const selectedTags = value.equals
      if (!selectedTags.every((tag): tag is string => typeof tag === 'string')) {
        conditions.push({ [field]: value })
        continue
      }

      const uniqueTags = [...new Set(selectedTags)]
      if (uniqueTags.length > 0) {
        conditions.push({
          or: uniqueTags.map((tag) => ({
            tags: {
              ...value,
              equals: tag,
            },
          })),
        })
        continue
      }
    }

    conditions.push({ [field]: value })
  }

  if (conditions.length === 1) return conditions[0]
  if (conditions.length > 1) return { and: conditions }
  return {}
}

export const mergeMediaTags = (
  existingTags: string[] | null | undefined,
  addedTags: string[],
): string[] => {
  const mergedTags = [...(existingTags ?? [])]
  const knownTags = new Set(mergedTags.map((tag) => tag.trim().toLowerCase()))

  for (const tag of addedTags) {
    const trimmedTag = tag.trim()
    const normalizedTag = trimmedTag.toLowerCase()
    if (normalizedTag && !knownTags.has(normalizedTag)) {
      mergedTags.push(trimmedTag)
      knownTags.add(normalizedTag)
    }
  }

  return mergedTags
}

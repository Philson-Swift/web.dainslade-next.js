import { describe, expect, it } from 'vitest'

import {
  combineMediaFilterGroupsWithAnd,
  isBulkMediaUpdateRequest,
  mergeMediaTags,
  normalizeMediaTagFilter,
} from '@/collections/mediaTags'

describe('media tag filters', () => {
  it('combines separate filter groups with AND while preserving selected tag values', () => {
    const where = {
      or: [
        { and: [{ tags: { equals: ['Original Art', '2026'] } }] },
        { and: [{ tags: { not_in: ['NSFW'] } }] },
      ],
    }

    const combinedWhere = combineMediaFilterGroupsWithAnd(where)

    expect(combinedWhere).toEqual({
      or: [
        {
          and: [{ tags: { equals: ['Original Art', '2026'] } }, { tags: { not_in: ['NSFW'] } }],
        },
      ],
    })
    expect(combineMediaFilterGroupsWithAnd(combinedWhere)).toBe(combinedWhere)
  })

  it('leaves unrelated OR filter groups unchanged', () => {
    const where = {
      or: [{ and: [{ alt: { equals: 'one' } }] }, { and: [{ alt: { equals: 'two' } }] }],
    }

    expect(combineMediaFilterGroupsWithAnd(where)).toBe(where)
  })

  it('matches any selected tag independent of its position in the media tag array', () => {
    expect(
      normalizeMediaTagFilter({
        tags: { equals: ['blue', 'green'] },
      }),
    ).toEqual({
      or: [{ tags: { equals: 'blue' } }, { tags: { equals: 'green' } }],
    })

    expect(
      normalizeMediaTagFilter({
        tags: { equals: ['green', 'blue'] },
      }),
    ).toEqual({
      or: [{ tags: { equals: 'green' } }, { tags: { equals: 'blue' } }],
    })
  })

  it('does not change free-text search or operators that already match any tag', () => {
    expect(normalizeMediaTagFilter({ tags: { like: 'blue, green' } })).toEqual({
      tags: { like: 'blue, green' },
    })
    expect(normalizeMediaTagFilter({ tags: { in: ['blue', 'green'] } })).toEqual({
      tags: { in: ['blue', 'green'] },
    })
  })

  it('ANDs other filters with the OR group of selected tags', () => {
    expect(
      normalizeMediaTagFilter({
        and: [{ tags: { equals: ['blue', 'green'] } }, { alt: { equals: 'landscape' } }],
      }),
    ).toEqual({
      and: [
        {
          or: [{ tags: { equals: 'blue' } }, { tags: { equals: 'green' } }],
        },
        { alt: { equals: 'landscape' } },
      ],
    })
  })

  it('converts Payload OR filter groups containing multi-tag equals into AND groups', () => {
    expect(
      normalizeMediaTagFilter({
        or: [
          { and: [{ tags: { equals: ['Original Art', '2026'] } }] },
          { and: [{ tags: { not_in: ['NSFW'] } }] },
        ],
      }),
    ).toEqual({
      and: [
        { or: [{ tags: { equals: 'Original Art' } }, { tags: { equals: '2026' } }] },
        { tags: { not_in: ['NSFW'] } },
      ],
    })
  })
})

describe('media bulk tag updates', () => {
  it('recognizes Payload bulk-edit requests', () => {
    expect(
      isBulkMediaUpdateRequest({
        method: 'PATCH',
        query: { where: { id: { in: ['image-1', 'image-2'] } } },
        routeParams: { collection: 'media' },
      }),
    ).toBe(true)

    expect(
      isBulkMediaUpdateRequest({
        method: 'PATCH',
        query: { where: { id: { equals: 'image-1' } } },
        routeParams: { collection: 'media', id: 'image-1' },
      }),
    ).toBe(false)
  })

  it('adds new tags while preserving existing tags and avoiding duplicates', () => {
    expect(
      mergeMediaTags(['Featured', 'landscape'], [' nature ', 'featured', '', 'nature']),
    ).toEqual(['Featured', 'landscape', 'nature'])
  })

  it('adds tags when an image has no existing tags', () => {
    expect(mergeMediaTags(null, [' nature '])).toEqual(['nature'])
  })
})

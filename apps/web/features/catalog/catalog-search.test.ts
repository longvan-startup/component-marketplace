import { describe, expect, test } from 'bun:test'
import { MOCK_COMPONENTS } from '../../mocks/components'
import { extractInitials, normalizeSearchText, searchCatalogItems } from './catalog-search'

describe('catalog search — keywords and first letters', () => {
  test('extracts word initials and normalizes Vietnamese diacritics', () => {
    expect(extractInitials('Glass Bubble')).toBe('gb')
    expect(extractInitials('Shimmer Skeleton Block')).toBe('ssb')
    expect(normalizeSearchText('Khúc xạ Đá')).toBe('khuc xa da')
  })

  test('single starting letter ranks matching component names first without substring noise', () => {
    const gHits = searchCatalogItems(MOCK_COMPONENTS, 'g')
    expect(gHits[0]?.slug).toBe('glass-bubble')
    // "Image Accordion" has 'g' inside "Image", not as a starting letter — still matches via tag "gallery",
    // whereas "Copyable Slug Field" has no 'g'-starting word/tag and must not match.
    expect(gHits.some((item) => item.slug === 'copyable-slug-field')).toBe(false)

    const iHits = searchCatalogItems(MOCK_COMPONENTS, 'i')
    expect(iHits[0]?.slug).toBe('image-accordion')

    const cHits = searchCatalogItems(MOCK_COMPONENTS, 'c')
    expect(cHits[0]?.slug).toBe('copyable-slug-field')
  })

  test('multi-word initials match components directly', () => {
    expect(searchCatalogItems(MOCK_COMPONENTS, 'gb')[0]?.slug).toBe('glass-bubble')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'ia')[0]?.slug).toBe('image-accordion')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'sb')[0]?.slug).toBe('stacked-bars')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'ssb')[0]?.slug).toBe('shimmer-skeleton-block')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'flg')[0]?.slug).toBe('fade-list-group')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'csf')[0]?.slug).toBe('copyable-slug-field')

    const ssSlugs = searchCatalogItems(MOCK_COMPONENTS, 'ss').map((item) => item.slug)
    expect(ssSlugs).toContain('stone-skip')
    expect(ssSlugs).toContain('shimmer-skeleton-block')
  })

  test('matches Vietnamese and English keywords regardless of diacritics or case', () => {
    expect(searchCatalogItems(MOCK_COMPONENTS, 'khuc xa')[0]?.slug).toBe('glass-bubble')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'nem da')[0]?.slug).toBe('stone-skip')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'SHIMMER').map((i) => i.slug)).toEqual([
      'shimmer-skeleton-block',
    ])
    expect(searchCatalogItems(MOCK_COMPONENTS, 'skeleton').map((i) => i.slug)).toEqual([
      'shimmer-skeleton-block',
    ])
  })

  test('matches localized category labels and returns empty list on unknown queries', () => {
    const labels = {
      animation: 'Hiệu ứng',
      'react-component': 'Component React',
      tool: 'Công cụ',
    }
    const toolHits = searchCatalogItems(MOCK_COMPONENTS, 'cong cu', labels)
    expect(toolHits.length).toBe(2)
    expect(toolHits.every((item) => item.category === 'tool')).toBe(true)

    expect(searchCatalogItems(MOCK_COMPONENTS, 'zzzznope')).toEqual([])
    expect(searchCatalogItems(MOCK_COMPONENTS, '   ')).toHaveLength(MOCK_COMPONENTS.length)
  })
})

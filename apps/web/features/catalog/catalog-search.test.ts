import { describe, expect, test } from 'bun:test'
import { MOCK_COMPONENTS } from '../../mocks/components'
import { extractInitials, normalizeSearchText, searchCatalogItems } from './catalog-search'

describe('catalog search — keywords and first letters', () => {
  test('extracts word initials and normalizes Vietnamese diacritics', () => {
    expect(extractInitials('Glass Bubble')).toBe('gb')
    expect(extractInitials('Tactile Vernier Ruler')).toBe('tvr')
    expect(normalizeSearchText('Khúc xạ Đá')).toBe('khuc xa da')
  })

  test('single starting letter ranks matching component names first without substring noise', () => {
    const gHits = searchCatalogItems(MOCK_COMPONENTS, 'g')
    expect(gHits[0]?.slug).toBe('glass-bubble')
    expect(gHits.some((item) => item.slug === 'command-vault')).toBe(false)

    const iHits = searchCatalogItems(MOCK_COMPONENTS, 'i')
    expect(iHits[0]?.slug).toBe('image-accordion')

    const pHits = searchCatalogItems(MOCK_COMPONENTS, 'p')
    expect(pHits[0]?.slug).toBe('paper-fold')

    const vHits = searchCatalogItems(MOCK_COMPONENTS, 'v')
    expect(vHits.slice(0, 2).map((item) => item.slug)).toEqual(['vinyl-sleeve', 'vernier-ruler'])

    // Typing "d" must only match names with a word starting with "d", never hidden tags like "dial"/"data"
    const dHits = searchCatalogItems(MOCK_COMPONENTS, 'd')
    expect(dHits.some((item) => item.slug === 'vernier-ruler')).toBe(false)
    expect(dHits.some((item) => item.slug === 'stacked-bars')).toBe(false)
    expect(dHits.some((item) => item.slug === 'rotary-knob')).toBe(true)
    expect(dHits.some((item) => item.slug === 'hold-to-confirm')).toBe(true)
  })

  test('multi-word initials match components directly', () => {
    expect(searchCatalogItems(MOCK_COMPONENTS, 'gb')[0]?.slug).toBe('glass-bubble')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'ia')[0]?.slug).toBe('image-accordion')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'sb')[0]?.slug).toBe('stacked-bars')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'tvr')[0]?.slug).toBe('vernier-ruler')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'vsp')[0]?.slug).toBe('vinyl-sleeve')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'pfs')[0]?.slug).toBe('paper-fold')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'kcv')[0]?.slug).toBe('command-vault')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'sfb')[0]?.slug).toBe('split-flap')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'mcc')[0]?.slug).toBe('market-candle-chart')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'mic')[0]?.slug).toBe('metallic-card')
  })

  test('matches Vietnamese and English keywords regardless of diacritics or case', () => {
    expect(searchCatalogItems(MOCK_COMPONENTS, 'khuc xa')[0]?.slug).toBe('glass-bubble')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'nem da')[0]?.slug).toBe('stone-skip')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'SOLARI').map((i) => i.slug)).toEqual(['split-flap'])
    expect(searchCatalogItems(MOCK_COMPONENTS, 'origami').map((i) => i.slug)).toEqual([
      'paper-fold',
    ])
    expect(searchCatalogItems(MOCK_COMPONENTS, 'chung khoan')[0]?.slug).toBe('market-candle-chart')
    expect(searchCatalogItems(MOCK_COMPONENTS, 'titanium')[0]?.slug).toBe('metallic-card')
  })

  test('matches localized category labels and returns empty list on unknown queries', () => {
    const labels = {
      animation: 'Hiệu ứng',
      'react-component': 'Component React',
      tool: 'Công cụ',
    }
    const toolHits = searchCatalogItems(MOCK_COMPONENTS, 'cong cu', labels)
    const expectedToolCount = MOCK_COMPONENTS.filter((item) => item.category === 'tool').length
    expect(toolHits.length).toBe(expectedToolCount)
    expect(toolHits.every((item) => item.category === 'tool')).toBe(true)

    expect(searchCatalogItems(MOCK_COMPONENTS, 'zzzznope')).toEqual([])
    expect(searchCatalogItems(MOCK_COMPONENTS, '   ')).toHaveLength(MOCK_COMPONENTS.length)
  })
})

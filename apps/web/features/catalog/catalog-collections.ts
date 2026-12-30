/**
 * Universal UI pattern groups for /components (Controls, Cards, Data, Media,
 * Backgrounds & 3D, Text & Dev). Driven by component tags/slugs so components
 * stay reusable across any product domain with zero DB schema changes.
 */
import type { CatalogItem } from './catalog-source'

export const COLLECTION_IDS = ['controls', 'cards', 'data', 'media', 'backgrounds', 'dev'] as const

export type CollectionId = (typeof COLLECTION_IDS)[number]

export interface CatalogCollectionDef {
  readonly id: CollectionId
  readonly matchTags: readonly string[]
  readonly matchSlugs?: readonly string[]
}

export const CATALOG_COLLECTIONS: readonly CatalogCollectionDef[] = [
  {
    id: 'controls',
    matchTags: [
      'button',
      'switch',
      'toggle',
      'rocker',
      'otp',
      'passcode',
      'input',
      'confirm',
      'hold',
      'safety',
      'slider',
      'volume',
      'knob',
      'detent',
      'vietqr',
      'transfer',
      'micro-ui',
    ],
  },
  {
    id: 'cards',
    matchTags: [
      'card',
      'cards',
      'balance',
      'spending',
      'shelf',
      'paper',
      'origami',
      'receipt',
      'stack',
      'folder',
      'gallery',
      'image',
    ],
  },
  {
    id: 'data',
    matchTags: [
      'chart',
      'data',
      'candlestick',
      'orderbook',
      'stocks',
      'trading',
      'ruler',
      'odometer',
    ],
  },
  {
    id: 'media',
    matchTags: [
      'audio',
      'music',
      'visualizer',
      'spectrum',
      'equalizer',
      'mixer',
      'vinyl',
      'reader',
      'compare',
      'curtain',
      'photo',
    ],
  },
  {
    id: 'backgrounds',
    matchTags: [
      'shader',
      'webgl',
      'fluid',
      'ink',
      'globe',
      'earth',
      'sand',
      'water',
      'ripple',
      'refraction',
      'glass',
      'cube',
      'matrix',
      'glyph',
      'background',
    ],
    matchSlugs: ['stone-skip'],
  },
  {
    id: 'dev',
    matchTags: ['cli', 'terminal', 'token', 'clipboard', 'split-flap', 'typography'],
  },
] as const

const COLLECTION_MAP = new Map<CollectionId, CatalogCollectionDef>(
  CATALOG_COLLECTIONS.map((entry) => [entry.id, entry]),
)

export function parseCollectionId(raw: string | string[] | undefined): CollectionId | undefined {
  if (typeof raw !== 'string') return undefined
  const normalized = raw.trim().toLowerCase()
  return (COLLECTION_IDS as readonly string[]).includes(normalized)
    ? (normalized as CollectionId)
    : undefined
}

export function getCollectionDef(id: CollectionId): CatalogCollectionDef {
  const def = COLLECTION_MAP.get(id)
  if (!def) throw new Error(`Unknown collection id: ${id}`)
  return def
}

export function itemMatchesCollection(
  item: Pick<CatalogItem, 'slug' | 'tags'>,
  collectionId: CollectionId,
): boolean {
  const def = COLLECTION_MAP.get(collectionId)
  if (!def) return false
  if (def.matchSlugs?.includes(item.slug)) return true
  const tagSet = new Set(item.tags.map((tag) => tag.trim().toLowerCase()))
  return def.matchTags.some((target) => tagSet.has(target))
}

export type CollectionCounts = { all: number } & Record<CollectionId, number>

export function deriveCollectionCounts(items: readonly CatalogItem[]): CollectionCounts {
  const counts: CollectionCounts = {
    all: items.length,
    controls: 0,
    cards: 0,
    data: 0,
    media: 0,
    backgrounds: 0,
    dev: 0,
  }
  for (const item of items) {
    for (const col of CATALOG_COLLECTIONS) {
      if (itemMatchesCollection(item, col.id)) {
        counts[col.id] += 1
      }
    }
  }
  return counts
}

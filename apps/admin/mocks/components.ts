/** Published components for mock mode; each slug has catalog art to show. */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'

type Row = [slug: string, name: string, category: CatalogCategory, tier: 'free' | 'pro']

const ROWS: Row[] = [
  ['vernier-ruler', 'Tactile Vernier Ruler', 'animation', 'pro'],
  ['image-accordion', 'Image Accordion', 'animation', 'free'],
  ['stone-skip', 'Stone Skip', 'animation', 'free'],
  ['stacked-bars', 'Stacked Bars', 'react-component', 'free'],
  ['glass-bubble', 'Glass Bubble', 'animation', 'free'],
  ['command-vault', 'Command Vault', 'react-component', 'pro'],
  ['split-flap', 'Split-Flap Board', 'animation', 'pro'],
  ['metallic-card', 'Metallic Card', 'react-component', 'pro'],
]

export const MOCK_COMPONENTS: CatalogComponent[] = ROWS.map(
  ([slug, name, category, accessTier], index) => ({
    id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
    slug,
    name,
    summary: `${name} sample row.`,
    description: `${name}, a sample row for mock mode.`,
    category,
    tags: [category],
    latestVersion: '1.0.0',
    author: 'luva',
    isPublished: true,
    accessTier,
  }),
)

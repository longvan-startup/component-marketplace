/**
 * AuthShowcase — Figma "Showcase" (154:6097): an even dark panel whose dots
 * ripple like sand blown from the bottom left to the top right and dent under the
 * mouse as the hero dots do, real catalog components circling an imaginary centre, and a headline. Purely decorative, so
 * it is hidden from assistive tech, ignores the pointer (apart from the dots) and
 * is dropped below `lg`.
 */
import { TIER_LABEL, tierVariant } from '../../../features/catalog/catalog-labels'
import {
  type CatalogItem,
  createMockCatalogSource,
  getCatalogSource,
} from '../../../features/catalog/catalog-source'
import { getMessages } from '../../../i18n/server'
import { SandDots } from '../../effects/sand-dots'
import { ShowcaseCopy } from './showcase-copy'
import { type OrbitCard, ShowcaseOrbit } from './showcase-orbit'
import { ORBIT_CARD_COUNT } from './showcase-orbit-pose'

/* The three artworks, handed out in turn: the catalog has no preview images yet. */
const ARTWORK = ['/auth/showcase-1.jpg', '/auth/showcase-2.jpg', '/auth/showcase-3.jpg'] as const

/* The real components, or none when the catalog cannot be read. Only when running
   locally is the mock catalog used instead, so the panel is not empty while the API
   is down; in production it never shows made-up components. */
async function loadOrbitCards(): Promise<OrbitCard[]> {
  let items: CatalogItem[] = []
  try {
    items = (await getCatalogSource().list({ pageSize: ORBIT_CARD_COUNT })).items
  } catch {
    items = []
  }
  if (items.length === 0 && process.env.NODE_ENV !== 'production') {
    items = (await createMockCatalogSource().list({ pageSize: ORBIT_CARD_COUNT })).items
  }
  if (items.length === 0) return []
  const { catalog } = await getMessages()
  return Array.from({ length: ORBIT_CARD_COUNT }, (_, index) => {
    const item = items[index % items.length] as CatalogItem
    return {
      id: `${item.id}-${index}`,
      name: item.name,
      byline: catalog.byAuthor(item.author),
      categoryLabel: catalog.categories[item.category],
      tierLabel: item.accessTier ? TIER_LABEL[item.accessTier] : undefined,
      tierVariant: item.accessTier ? tierVariant(item.accessTier) : undefined,
      image: ARTWORK[index % ARTWORK.length] as string,
    }
  })
}

export async function AuthShowcase() {
  const cards = await loadOrbitCards()
  return (
    <aside aria-hidden="true" className="relative hidden overflow-hidden bg-stage lg:block">
      <div className="pointer-events-none absolute inset-0">
        <SandDots />
      </div>

      <div className="relative flex h-full min-h-screen flex-col items-center justify-center gap-5">
        {cards.length > 0 ? <ShowcaseOrbit cards={cards} /> : null}
        <ShowcaseCopy />
      </div>
    </aside>
  )
}

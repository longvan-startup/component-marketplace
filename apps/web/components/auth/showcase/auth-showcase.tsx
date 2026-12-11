/**
 * AuthShowcase — Figma "Showcase" (154:6097): an even dark panel whose dots
 * ripple like sand blown from the bottom left to the top right and dent under the
 * mouse as the hero dots do, real catalog components (a random draw on each
 * visit, each with its live preview) circling an imaginary centre, and a
 * headline. Purely decorative, so it is hidden from assistive tech, ignores the
 * pointer (apart from the dots) and is dropped below `lg`.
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

/* How many components the showcase draws from: one page of the catalog. The
   browser picks the cards from these on each visit. */
const POOL_SIZE = 48

/* The real components, or none when the catalog cannot be read. Only when running
   locally is the mock catalog used instead, so the panel is not empty while the API
   is down; in production it never shows made-up components. */
async function loadOrbitPool(): Promise<OrbitCard[]> {
  let items: CatalogItem[] = []
  try {
    items = (await getCatalogSource().list({ pageSize: POOL_SIZE })).items
  } catch {
    items = []
  }
  if (items.length === 0 && process.env.NODE_ENV !== 'production') {
    items = (await createMockCatalogSource().list({ pageSize: POOL_SIZE })).items
  }
  if (items.length === 0) return []
  const { catalog } = await getMessages()
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    byline: catalog.byAuthor(item.author),
    categoryLabel: catalog.categories[item.category],
    tierLabel: item.accessTier ? TIER_LABEL[item.accessTier] : undefined,
    tierVariant: item.accessTier ? tierVariant(item.accessTier) : undefined,
    item,
  }))
}

export async function AuthShowcase() {
  const pool = await loadOrbitPool()
  return (
    <aside aria-hidden="true" className="relative hidden overflow-hidden bg-stage lg:block">
      <div className="pointer-events-none absolute inset-0">
        <SandDots />
      </div>

      <div className="relative flex h-full min-h-screen flex-col items-center justify-center gap-5">
        {pool.length > 0 ? <ShowcaseOrbit pool={pool} /> : null}
        <ShowcaseCopy />
      </div>
    </aside>
  )
}

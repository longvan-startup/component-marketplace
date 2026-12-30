import type { Metadata } from 'next'
import { CatalogGrid } from '@/components/catalog/gallery/catalog-grid'
import { parseCollectionId } from '@/features/catalog/catalog-collections'
import { parseOpenSlug } from '@/features/catalog/catalog-open'
import {
  getCatalogSource,
  parseCatalogQuery,
  resolveApiMode,
} from '@/features/catalog/catalog-source'
import type { DemoManifest } from '@/features/demo/demo-manifest'
import { getDemoManifest } from '@/features/demo/demo-source'
import { getMessages } from '@/i18n/server'

interface CatalogPageProps {
  searchParams: Promise<{
    q?: string | string[]
    category?: string | string[]
    collection?: string | string[]
    tag?: string | string[]
    page?: string | string[]
    open?: string | string[]
  }>
}

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.catalog.metaTitle, description: m.catalog.metaDescription }
}

/* Catalog listing — Server Component. Reads ONCE through the catalog data layer
   (1 request instead of 5 per-category fan-out queries) and hands the catalog
   to CatalogGrid for instant client filtering with 100% synchronized counts. */
export const dynamic = 'force-dynamic'

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams
  const query = parseCatalogQuery(params)
  const source = getCatalogSource()
  const sourceMode = resolveApiMode()
  const result = await source.list({ pageSize: 48 })

  const demos: Record<string, DemoManifest | null> = Object.fromEntries(
    result.items.map((item) => [item.slug, getDemoManifest(item.slug)]),
  )

  return (
    <section className="relative left-1/2 flex w-[min(1440px,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-7 pb-6 sm:w-[min(1440px,calc(100vw-4rem))]">
      <CatalogGrid
        items={result.items}
        demos={demos}
        initialCategory={query.category}
        initialCollection={parseCollectionId(params.collection)}
        initialTag={query.tag}
        initialQuery={query.q}
        initialOpen={parseOpenSlug(params.open, result.items)}
        unavailable={result.unavailable}
        sourceMode={sourceMode}
      />
    </section>
  )
}

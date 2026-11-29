import type { Metadata } from 'next'
import Link from 'next/link'
import { ComponentCard } from '@/components/catalog/component-card'
import { CATEGORIES_IN_ORDER } from '@/features/catalog/catalog-labels'
import {
  type CatalogListQuery,
  getCatalogSource,
  parseCatalogQuery,
} from '@/features/catalog/catalog-source'
import { getDemoManifest } from '@/features/demo/demo-source'
import { getMessages } from '@/i18n/server'

interface CatalogPageProps {
  searchParams: Promise<{
    q?: string | string[]
    category?: string | string[]
    page?: string | string[]
  }>
}

const CATEGORY_FILTERS = [undefined, ...CATEGORIES_IN_ORDER]

function catalogHref(query: Pick<CatalogListQuery, 'q' | 'category'>) {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.category) params.set('category', query.category)
  const search = params.toString()
  return search ? `/components?${search}` : '/components'
}

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.catalog.metaTitle, description: m.catalog.metaDescription }
}

/* Catalog listing — Server Component. Data is read ONLY through the catalog
   data layer; the page never imports the mock array or the fetch client.
   Live fetches happen per request; the API is not reachable at build time. */
export const dynamic = 'force-dynamic'

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams
  const query = parseCatalogQuery(params)
  const source = getCatalogSource()
  const result = await source.list(query)
  const m = await getMessages()

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{m.catalog.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {m.catalog.summary(result.total, query.q, result.page)}
          </p>
        </div>
      </header>

      <nav aria-label={m.catalog.filterLabel} className="flex flex-wrap gap-2">
        {CATEGORY_FILTERS.map((category) => {
          const active = category === query.category
          return (
            <Link
              key={category ?? 'all'}
              href={catalogHref({ q: query.q, category })}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center rounded-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active
                  ? 'bg-foreground font-medium text-background'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {category ? m.catalog.categories[category] : m.catalog.all}
            </Link>
          )
        })}
      </nav>

      {result.unavailable ? (
        <p className="rounded-card border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {m.catalog.unavailable}
        </p>
      ) : result.items.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {m.catalog.empty}
        </p>
      ) : (
        <ul className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((item) => (
            <li key={item.id} className="min-w-0">
              <ComponentCard item={item} demo={getDemoManifest(item.slug)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

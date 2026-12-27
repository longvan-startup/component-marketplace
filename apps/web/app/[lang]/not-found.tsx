import { buttonClasses } from '@marketplace/web-kit/ui/button'
import type { Metadata } from 'next'
import Link from 'next/link'
import { NavSearchProvider } from '@/components/layout/search/search-context'
import { LostPath, PathMatches } from '@/components/layout/status/lost-path'
import { MissingTiles } from '@/components/layout/status/missing-tiles'
import { StatusScreen } from '@/components/layout/status/status-screen'
import { StatusSearch } from '@/components/layout/status/status-search'
import {
  type CatalogItem,
  getCatalogSource,
  resolveApiMode,
} from '@/features/catalog/catalog-source'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.common.notFoundTitle }
}

/* The catalog for the Search popup and the "did you mean" list. A catalog that
   cannot load leaves the list hidden and the popup loading on its own; the page
   itself never fails. */
async function catalogItems(): Promise<CatalogItem[]> {
  try {
    return (await getCatalogSource().list({ pageSize: 48 })).items
  } catch {
    return []
  }
}

/* Shown for any unknown URL: the tray toy on one side, the way out on the other.
   This page has no site shell, so it brings the Search popup (and Ctrl K, /) itself. */
export default async function NotFound() {
  const [{ common: m }, items] = await Promise.all([getMessages(), catalogItems()])
  const names = items.map(({ slug, name, category }) => ({ slug, name, category }))
  return (
    <NavSearchProvider initialItems={items} sourceMode={resolveApiMode()}>
      <StatusScreen wide>
        <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-14">
          <MissingTiles />
          <div className="flex w-full flex-col items-start gap-5 text-left">
            <LostPath />
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{m.notFoundTitle}</h1>
            <p className="text-base leading-6 text-muted-foreground">{m.notFoundBody}</p>
            <PathMatches items={names} />
            <StatusSearch />
            <div className="flex flex-wrap gap-3">
              <Link href="/" className={buttonClasses({ size: 'lg' })}>
                {m.backHome}
              </Link>
              <Link
                href="/components"
                className={buttonClasses({ variant: 'secondary', size: 'lg' })}
              >
                {m.viewComponents}
              </Link>
            </div>
          </div>
        </div>
      </StatusScreen>
    </NavSearchProvider>
  )
}

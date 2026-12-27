'use client'

/**
 * The address the visitor asked for, and the catalog components whose names are
 * close to it. The page has the catalog; the path is only known here, in the
 * browser. Nothing close means no list at all, not a list of fillers.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { stripLocale } from '@marketplace/web-kit/i18n/config'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { nearestComponents } from '../../../features/catalog/nearest-components'
import { useMessages } from '../../../i18n/client'

export interface LostPathItem {
  slug: string
  name: string
  category: CatalogCategory
}

/* the three logo colours again, one per row, so each match reads as a block */
const BLOCKS = [
  'bg-primary-light text-stage',
  'bg-primary text-primary-foreground',
  'bg-primary-dark text-primary-foreground',
]

function useLostPath(): string {
  return stripLocale(usePathname() ?? '/')
}

/** `404 · /the/path`, cut short with an ellipsis when it is long. */
export function LostPath() {
  const path = useLostPath()
  return (
    <p className="flex max-w-full items-center gap-2 font-mono text-sm text-muted-foreground">
      <span className="font-semibold text-primary">404</span>
      <span aria-hidden="true">·</span>
      <span className="truncate">{path}</span>
    </p>
  )
}

/** Up to three components close to the path; nothing when none is close. */
export function PathMatches({ items }: { items: readonly LostPathItem[] }) {
  const path = useLostPath()
  const m = useMessages()
  const matches = nearestComponents(path, items)
  if (matches.length === 0) return null
  return (
    <nav aria-label={m.common.didYouMean} className="flex w-full flex-col gap-2">
      <p className="text-sm font-medium text-muted-foreground">{m.common.didYouMean}</p>
      <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
        {matches.map((item, index) => (
          <li key={item.slug}>
            <Link
              href={`/components?open=${item.slug}`}
              className="flex min-h-14 items-center gap-3 px-3.5 py-2.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${BLOCKS[index % BLOCKS.length]}`}
              >
                {item.name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
              <span className="shrink-0 text-sm text-muted-foreground">
                {m.catalog.categories[item.category]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

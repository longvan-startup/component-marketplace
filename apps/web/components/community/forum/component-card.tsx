'use client'

/** The component a post is about: its picture and name, the whole card opens it. */
import Link from 'next/link'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { CatalogStage } from '../../catalog/gallery/catalog-stage'
import { ChevronRightIcon } from '../hub/community-icons'
import { groupName } from '../server/group-name'

export function ComponentCard({ slug, items }: { slug: string; items: readonly CatalogItem[] }) {
  const m = useMessages().community
  const item = items.find((entry) => entry.slug === slug)
  return (
    <Link
      href={`/components?open=${encodeURIComponent(slug)}`}
      className="group flex items-center gap-4 rounded-xl border border-border p-2.5 transition-colors hover:border-primary/50 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {item ? (
        <span className="relative block h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-zinc-950 sm:h-24 sm:w-40">
          <CatalogStage item={item} inset="flush" animate={false} />
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-1 py-1">
        <span className="truncate text-base font-medium text-foreground">
          {groupName(slug, items)}
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
          {m.openComponent}
          <ChevronRightIcon className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  )
}

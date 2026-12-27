'use client'

import type { CatalogCategory } from '@marketplace/shared'
import { stripLocale } from '@marketplace/web-kit/i18n/config'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { catalogHref } from '../../../features/admin/admin-filters'
import { CATEGORY_ORDER } from '../../../features/admin/admin-stats'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconDraft, IconFolder } from '../admin-icons'
import { ADMIN_PAGES } from './nav-items'

/* The panel's links: pages, component states and the category tree. Each one
   is a real address, so the current selection survives a reload. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const m = useMessages()
  const t = m.admin.shell
  const route = stripLocale(usePathname())
  const query = useSearchParams().toString()
  const here = query ? `${route}?${query}` : route
  const { items, apiStats } = useAdminData()
  const published = items.filter((item) => item.isPublished).length
  const drafts = items.length - published
  const pro = items.filter((item) => item.accessTier === 'pro').length
  const counts = { overview: null, components: items.length, users: apiStats?.users.total ?? null }

  const link = (
    href: string,
    label: string,
    count: number | null,
    lead: React.ReactNode,
    extra = '',
  ) => (
    <li key={href}>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={here === href ? 'page' : undefined}
        className={`flex min-h-8 items-center gap-2 rounded-lg px-2 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:shadow-admin hover:bg-card/70 ${extra}`}
      >
        {lead}
        <span className="truncate">{label}</span>
        {count === null ? null : (
          <span className="ml-auto font-mono text-[11px] font-normal tabular-nums text-muted-foreground">
            {count}
          </span>
        )}
      </Link>
    </li>
  )
  const dot = (color: string) => (
    <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${color}`} />
  )
  const heading = (text: string) => (
    <p className="px-2 pb-1 pt-4 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
      {text}
    </p>
  )
  const inCategory = (category: CatalogCategory) =>
    items.filter((item) => item.category === category)

  const queue = <IconDraft className="size-4 shrink-0" />

  return (
    <nav aria-label={t.navManage}>
      {heading(t.navManage)}
      <ul className="flex flex-col gap-0.5">
        {ADMIN_PAGES.flatMap(({ key, href, Icon }) => {
          const page = link(href, t[key], counts[key], <Icon className="size-4 shrink-0" />)
          // The review queue is a view of the components page, so it follows it.
          return key === 'components'
            ? [page, link(catalogHref({ status: 'draft' }), t.queue, drafts, queue)]
            : [page]
        })}
      </ul>
      {heading(t.navStatus)}
      <ul className="flex flex-col gap-0.5">
        {link(catalogHref({ status: 'published' }), t.live, published, dot('bg-accent'))}
        {link(catalogHref({ tier: 'pro' }), t.proTier, pro, dot('bg-primary'))}
      </ul>
      {heading(t.navCategories)}
      <ul className="rounded-xl border border-border/70 bg-card/60 p-1">
        {CATEGORY_ORDER.map((category) => {
          const rows = inCategory(category)
          const folder = <IconFolder className="size-4 shrink-0" />
          return (
            <li key={category}>
              <ul>
                {link(
                  catalogHref({ category }),
                  m.catalog.categories[category],
                  rows.length,
                  folder,
                )}
                {(['free', 'pro'] as const).map((tier) =>
                  link(
                    catalogHref({ category, tier }),
                    TIER_LABEL[tier],
                    rows.filter((item) => item.accessTier === tier).length,
                    null,
                    'pl-8 text-muted-foreground',
                  ),
                )}
              </ul>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

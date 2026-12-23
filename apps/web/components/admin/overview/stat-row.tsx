'use client'

import Link from 'next/link'
import { catalogHref } from '../../../features/admin/admin-filters'
import type { AdminStats } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { StudioSurface } from '../studio-surface'
import { StatGauge } from './stat-gauge'

const share = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)

/* Four shares in one row; each card opens the list behind it. */
export function StatRow({ stats }: { stats: AdminStats }) {
  const t = useMessages().admin.overview
  const { total, users } = stats
  const cards = [
    {
      label: t.ringLive,
      detail: t.ofComponents(stats.published, total),
      percent: share(stats.published, total),
      tone: 'text-accent',
      href: catalogHref({ status: 'published' }),
    },
    {
      label: t.ringDrafts,
      detail: t.ofComponents(stats.drafts, total),
      percent: share(stats.drafts, total),
      tone: 'text-muted-foreground',
      href: catalogHref({ status: 'draft' }),
    },
    {
      label: t.ringProItems,
      detail: t.ofComponents(stats.pro, total),
      percent: share(stats.pro, total),
      tone: 'text-primary',
      href: catalogHref({ tier: 'pro' }),
    },
    {
      label: t.ringProMembers,
      detail: t.ofAccounts(users.proMembers, users.total),
      percent: share(users.proMembers, users.total),
      tone: 'text-primary-dark [[data-theme=dark]_&]:text-primary-light',
      href: '/admin/users',
    },
  ]

  return (
    <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map((card) => (
        <li key={card.label}>
          <StudioSurface className="h-full">
            <Link
              href={card.href}
              className="flex h-full flex-col items-center gap-3 rounded-2xl p-4 text-center outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <StatGauge percent={card.percent} tone={card.tone} />
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold text-foreground">{card.label}</span>
                <span className="text-xs text-muted-foreground">{card.detail}</span>
              </span>
            </Link>
          </StudioSurface>
        </li>
      ))}
    </ul>
  )
}

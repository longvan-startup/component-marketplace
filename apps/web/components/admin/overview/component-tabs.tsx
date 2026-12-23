'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { AdminItem } from '../../../features/admin/admin-source'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { AdminStageThumb } from '../admin-stage-thumb'
import { QUIET_BUTTON } from '../page-header'
import { PublishSwitch } from '../publish-switch'
import { StudioSurface } from '../studio-surface'

const SHOWN = 6
type Tab = 'live' | 'drafts' | 'pro'

const MATCH: Record<Tab, (item: AdminItem) => boolean> = {
  live: (item) => item.isPublished,
  drafts: (item) => !item.isPublished,
  pro: (item) => item.accessTier === 'pro',
}

/* A short list of components by state, each with its publish switch. */
export function ComponentTabs({ items }: { items: AdminItem[] }) {
  const m = useMessages()
  const t = m.admin.overview
  const [tab, setTab] = useState<Tab>('live')
  const labels: Record<Tab, string> = { live: t.tabLive, drafts: t.tabDrafts, pro: t.tabPro }
  const rows = items.filter(MATCH[tab]).slice(0, SHOWN)

  return (
    <StudioSurface className="p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-foreground">{t.listTitle}</h2>
        <Link href="/admin/components" className={QUIET_BUTTON}>
          {t.viewAll(items.length)}
        </Link>
      </div>
      <div className="mt-2 flex gap-4 border-b border-border">
        {(Object.keys(MATCH) as Tab[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className="min-h-9 border-b-2 border-transparent text-xs text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-foreground aria-pressed:font-semibold aria-pressed:text-foreground"
          >
            {labels[key]} {items.filter(MATCH[key]).length}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t.listEmpty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((item) => (
            <li key={item.slug} className="flex items-center gap-3 py-2">
              <AdminStageThumb slug={item.slug} category={item.category} size="sm" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[13px] font-semibold text-foreground">
                  {item.name}
                </span>
                <span className="truncate font-mono text-[11px] text-muted-foreground">
                  {m.catalog.categories[item.category]} · {TIER_LABEL[item.accessTier]} · v
                  {item.latestVersion}
                  <span className="hidden sm:inline">
                    {' · '}
                    {item.isPublished ? t.statusLive : t.statusDraft}
                  </span>
                </span>
              </div>
              <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
            </li>
          ))}
        </ul>
      )}
    </StudioSurface>
  )
}

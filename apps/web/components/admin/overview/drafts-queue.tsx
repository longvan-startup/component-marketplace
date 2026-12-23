'use client'

import { useState } from 'react'
import type { AdminItem } from '../../../features/admin/admin-source'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../admin-data'
import { INK_BUTTON, QUIET_BUTTON } from '../page-header'
import { StudioSurface } from '../studio-surface'

const SHOWN = 3

/* Drafts waiting for a decision: the first one is open with its actions;
   "later" sends it to the back of the queue for this visit. */
export function DraftsQueue({ items }: { items: AdminItem[] }) {
  const m = useMessages()
  const t = m.admin.overview
  const c = m.admin.catalog
  const { openEditor, togglePublished, announce } = useAdminData()
  const [postponed, setPostponed] = useState<string[]>([])
  const drafts = items
    .filter((item) => !item.isPublished)
    .sort((a, b) => postponed.indexOf(a.slug) - postponed.indexOf(b.slug))

  const publish = async (item: AdminItem) => {
    const ok = await togglePublished(item.slug, true)
    announce(ok ? c.published(item.name) : c.toggleFailed)
  }

  return (
    <StudioSurface className="p-4">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold text-foreground">{t.queueTitle}</h2>
        <span className="rounded-full bg-primary px-2 font-mono text-[11px] tabular-nums text-primary-foreground">
          {drafts.length}
        </span>
      </div>
      {drafts.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t.draftsEmpty}</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {drafts.slice(0, SHOWN).map((item, index) => (
            <li
              key={item.slug}
              className={`rounded-xl border border-border p-3 ${index === 0 ? 'bg-card shadow-admin' : 'bg-admin-panel'}`}
            >
              <p className="font-mono text-[10px] uppercase text-muted-foreground">
                {t.draftNumber(index + 1)}
              </p>
              <button
                type="button"
                onClick={() => openEditor(item.slug)}
                className="max-w-full truncate rounded-sm text-left text-[13px] font-semibold text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.name}
              </button>
              <p className="truncate text-[11px] text-muted-foreground">
                {m.catalog.categories[item.category]}, {TIER_LABEL[item.accessTier]}, v
                {item.latestVersion}
              </p>
              {index === 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => publish(item)}
                    className={`${INK_BUTTON} min-h-9! text-xs`}
                  >
                    {t.publish}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(item.slug)}
                    className={QUIET_BUTTON}
                  >
                    {t.edit}
                  </button>
                  {drafts.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPostponed((list) => [...list.filter((s) => s !== item.slug), item.slug])
                      }
                      className={QUIET_BUTTON}
                    >
                      {t.later}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </StudioSurface>
  )
}

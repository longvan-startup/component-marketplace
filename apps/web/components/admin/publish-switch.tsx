'use client'

import { useMessages } from '../../i18n/client'
import { useAdminData } from './admin-data'

/* Mechanical block publish switch: recessed studio track with a square
   Luva-block thumb and machined grip detent. Optional status tag renders
   LIVE / DRAFT inline for instant scannability in tables and stage cards. */
export function PublishSwitch({
  slug,
  name,
  published,
  showStatus = false,
}: {
  slug: string
  name: string
  published: boolean
  showStatus?: boolean
}) {
  const t = useMessages().admin.catalog
  const { togglePublished, announce } = useAdminData()

  const toggle = async () => {
    const next = !published
    const ok = await togglePublished(slug, next)
    announce(ok ? (next ? t.published(name) : t.unpublished(name)) : t.toggleFailed)
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={published}
        aria-label={t.publishLabel(name)}
        onClick={toggle}
        className="group/switch inline-flex h-11 w-12 shrink-0 items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="relative flex h-6 w-11 items-center rounded-[5px] border border-border bg-background p-[3px] transition-colors duration-200 group-hover/switch:border-foreground/30 group-aria-checked/switch:border-accent group-aria-checked/switch:bg-accent">
          <span className="flex size-4 items-center justify-center rounded-[3px] border border-border/70 bg-card shadow-2xs transition-transform duration-200 ease-out group-active/switch:scale-95 group-aria-checked/switch:translate-x-[18px] group-aria-checked/switch:border-transparent [[data-theme=dark]_&]:bg-muted-pressed group-aria-checked/switch:[[data-theme=dark]_&]:bg-card">
            <span
              aria-hidden="true"
              className="h-2 w-[1.5px] rounded-xs bg-muted-foreground/55 transition-colors group-aria-checked/switch:bg-accent"
            />
          </span>
        </span>
      </button>
      {showStatus ? (
        <span
          className={`hidden w-10 font-mono text-[10px] font-medium uppercase tracking-wider sm:inline ${published ? 'text-accent' : 'text-muted-foreground'}`}
        >
          {published ? t.statusLive : t.statusDraft}
        </span>
      ) : null}
    </span>
  )
}

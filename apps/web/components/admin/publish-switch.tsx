'use client'

import { useMessages } from '../../i18n/client'
import { useAdminData } from './admin-data'

/* A small round publish switch. The state is written next to the component,
   so the switch itself carries no text. */
export function PublishSwitch({
  slug,
  name,
  published,
}: {
  slug: string
  name: string
  published: boolean
}) {
  const t = useMessages().admin.catalog
  const { togglePublished, announce } = useAdminData()

  const toggle = async () => {
    const next = !published
    const ok = await togglePublished(slug, next)
    announce(ok ? (next ? t.published(name) : t.unpublished(name)) : t.toggleFailed)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={published}
      aria-label={t.publishLabel(name)}
      onClick={toggle}
      className="group/switch inline-flex h-11 w-12 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex h-5 w-9 items-center rounded-full bg-muted-foreground/35 p-0.5 transition-colors duration-200 group-aria-checked/switch:bg-accent">
        <span className="size-4 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out group-aria-checked/switch:translate-x-4" />
      </span>
    </button>
  )
}

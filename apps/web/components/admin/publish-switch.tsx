'use client'

import { useRef } from 'react'
import { useMessages } from '../../i18n/client'
import { type GsapScopeApi, useGsapScope } from '../../lib/gsap'
import { useAdminData } from './admin-data'

/* The publish switch. The thumb stretches like a drop of liquid as it travels,
   then settles; the row flips at once and goes back if the API says no. */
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
  const trackRef = useRef<HTMLButtonElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)

  useGsapScope(trackRef, ({ gsap }) => {
    gsapRef.current = gsap
    return () => {
      gsapRef.current = null
    }
  })

  const toggle = async () => {
    const next = !published
    const thumb = trackRef.current?.querySelector('[data-thumb]')
    const gsap = gsapRef.current
    if (gsap && thumb) {
      gsap
        .timeline()
        .to(thumb, { scaleX: 1.45, duration: 0.14, ease: 'power2.out' })
        .to(thumb, { scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)' })
    }
    const ok = await togglePublished(slug, next)
    announce(ok ? (next ? t.published(name) : t.unpublished(name)) : t.toggleFailed)
  }

  return (
    <button
      ref={trackRef}
      type="button"
      role="switch"
      aria-checked={published}
      aria-label={t.publishLabel(name)}
      onClick={toggle}
      className="group/switch relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-border/70 bg-muted-foreground/35 p-0.5 transition-colors duration-300 aria-checked:border-primary/40 aria-checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/* Two layers: CSS slides the outer one, GSAP squashes the inner one.
          GSAP writes `translate: none` on what it tweens, so they must not share. */}
      <span className="block transition-[translate] duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-aria-checked/switch:translate-x-5">
        <span
          data-thumb
          className="block size-6 rounded-full bg-card shadow-[0_2px_8px_-2px_var(--color-stage)]"
        />
      </span>
    </button>
  )
}

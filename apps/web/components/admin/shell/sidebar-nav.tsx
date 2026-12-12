'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'
import { ADMIN_PAGES, ADMIN_SOON, activeAdminPage } from './nav-items'

type Gsap = GsapScopeApi['gsap']

/* Moves the glass drop from one item to another like liquid: its leading edge
   stretches out to the new item first, then the trailing edge lets go and
   catches up with a soft wobble. */
function flow(
  gsap: Gsap,
  drop: HTMLElement,
  from: { y: number; h: number },
  to: { y: number; h: number },
) {
  const timeline = gsap.timeline()
  if (to.y > from.y) {
    timeline
      .to(drop, { height: to.y + to.h - from.y, duration: 0.2, ease: 'power2.in' })
      .to(drop, { y: to.y, height: to.h, duration: 0.6, ease: 'elastic.out(1, 0.7)' })
  } else {
    timeline
      .to(drop, { y: to.y, height: from.y + from.h - to.y, duration: 0.2, ease: 'power2.in' })
      .to(drop, { height: to.h, duration: 0.6, ease: 'elastic.out(1, 0.7)' })
  }
}

/* The page links and the "coming soon" items. When collapsed only the icons
   show, and each label becomes a tooltip on hover or focus. */
export function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean
  onNavigate?: () => void
}) {
  const m = useMessages().admin.shell
  const active = activeAdminPage(usePathname())
  const listRef = useRef<HTMLUListElement>(null)
  const dropRef = useRef<HTMLSpanElement>(null)
  const gsapRef = useRef<Gsap | null>(null)
  const last = useRef<{ y: number; h: number } | null>(null)

  useGsapScope(listRef, ({ gsap }) => {
    gsapRef.current = gsap
    return () => {
      gsapRef.current = null
    }
  })

  useLayoutEffect(() => {
    const drop = dropRef.current
    const item = listRef.current?.querySelector<HTMLElement>(`[data-nav="${active}"]`)
    if (!drop || !item) return
    const to = { y: item.offsetTop, h: item.offsetHeight }
    const gsap = gsapRef.current
    if (gsap && last.current && last.current.y !== to.y) flow(gsap, drop, last.current, to)
    else if (gsap) gsap.set(drop, { y: to.y, height: to.h })
    else Object.assign(drop.style, { transform: `translateY(${to.y}px)`, height: `${to.h}px` })
    last.current = to
  }, [active])

  const label = (text: string) => (
    <span
      className={`whitespace-nowrap transition-[opacity,translate] duration-300 ${collapsed ? 'pointer-events-none absolute left-full ml-4 -translate-x-1 rounded-badge border border-border bg-card px-2.5 py-1 text-xs opacity-0 shadow-lg group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100' : ''}`}
    >
      {text}
    </span>
  )

  return (
    <nav aria-label={m.navManage} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <p
          className={`px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-opacity ${collapsed ? 'opacity-0' : ''}`}
        >
          {m.navManage}
        </p>
        <ul ref={listRef} className="relative flex flex-col gap-1">
          <span
            ref={dropRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 rounded-[14px] border border-primary/25 bg-[linear-gradient(135deg,color-mix(in_oklab,var(--color-primary)_22%,transparent),color-mix(in_oklab,var(--color-primary)_8%,transparent))] shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-primary-foreground)_25%,transparent),0_8px_24px_-12px_var(--color-primary)]"
          />
          {ADMIN_PAGES.map(({ key, href, Icon }) => (
            <li key={key} data-nav={key}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active === key ? 'page' : undefined}
                aria-label={collapsed ? m[key] : undefined}
                className={`group relative flex h-11 items-center gap-3 rounded-[14px] px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${active === key ? 'text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'}`}
              >
                <Icon
                  className={`size-5 shrink-0 transition-colors ${active === key ? 'text-primary' : ''}`}
                />
                {label(m[key])}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-1.5">
        <p
          className={`px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-opacity ${collapsed ? 'opacity-0' : ''}`}
        >
          {m.navSoon}
        </p>
        <ul className="flex flex-col gap-1">
          {ADMIN_SOON.map(({ key, Icon }) => (
            <li key={key}>
              <span
                aria-disabled="true"
                className="group relative flex h-11 cursor-not-allowed items-center gap-3 rounded-[14px] px-3 text-sm font-medium text-muted-foreground/60"
              >
                <Icon className="size-5 shrink-0" />
                {label(m[key])}
                {collapsed ? (
                  <span className="sr-only">({m.soonBadge})</span>
                ) : (
                  <span className="ml-auto rounded-full border border-border/70 px-2 py-px text-[10px] font-semibold uppercase tracking-wide">
                    {m.soonBadge}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

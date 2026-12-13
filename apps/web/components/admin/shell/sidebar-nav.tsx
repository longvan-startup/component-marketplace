'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'
import { ADMIN_PAGES, ADMIN_SOON, activeAdminPage } from './nav-items'

type Gsap = GsapScopeApi['gsap']

/* Sidebar navigation with a crisp sliding neutral tile and a 2px brand index
   rail on the active route. Collapsed icons expose inverted tooltips on hover
   and keyboard focus. */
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
  const railRef = useRef<HTMLSpanElement>(null)
  const gsapRef = useRef<Gsap | null>(null)
  const placed = useRef(false)

  useGsapScope(listRef, ({ gsap }) => {
    gsapRef.current = gsap
    return () => {
      gsapRef.current = null
    }
  })

  useLayoutEffect(() => {
    const rail = railRef.current
    const item = listRef.current?.querySelector<HTMLElement>(`[data-nav="${active}"]`)
    if (!rail || !item) return
    const to = { y: item.offsetTop, height: item.offsetHeight }
    const gsap = gsapRef.current
    if (gsap && placed.current) {
      gsap.to(rail, { ...to, duration: 0.22, ease: 'power3.out' })
    } else if (gsap) {
      gsap.set(rail, to)
    } else {
      Object.assign(rail.style, {
        transform: `translateY(${to.y}px)`,
        height: `${to.height}px`,
      })
    }
    placed.current = true
  }, [active])

  const label = (text: string) => (
    <span
      className={`whitespace-nowrap transition-[opacity,translate] duration-150 ${collapsed ? 'pointer-events-none absolute left-full z-50 ml-3 -translate-x-1 rounded-[5px] bg-foreground px-2.5 py-1 text-xs font-medium text-background opacity-0 shadow-md group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100' : ''}`}
    >
      {text}
    </span>
  )

  return (
    <nav aria-label={m.navManage} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <p
          className={`px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground transition-opacity duration-200 ${collapsed ? 'opacity-0' : ''}`}
        >
          {m.navManage}
        </p>
        <ul ref={listRef} className="relative flex flex-col gap-0.5">
          <span
            ref={railRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 rounded-md border border-border/80 bg-muted"
          >
            <span className="absolute inset-y-2 left-0 w-[2px] rounded-xs bg-primary" />
          </span>
          {ADMIN_PAGES.map(({ key, href, Icon }) => {
            const current = active === key
            return (
              <li key={key} data-nav={key}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={current ? 'page' : undefined}
                  aria-label={collapsed ? m[key] : undefined}
                  className={`group relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${current ? 'text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'}`}
                >
                  <Icon
                    className={`size-[18px] shrink-0 transition-colors ${current ? 'text-primary' : ''}`}
                  />
                  {label(m[key])}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="flex flex-col gap-1.5">
        <p
          className={`px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground transition-opacity duration-200 ${collapsed ? 'opacity-0' : ''}`}
        >
          {m.navSoon}
        </p>
        <ul className="flex flex-col gap-0.5">
          {ADMIN_SOON.map(({ key, Icon }) => (
            <li key={key}>
              <span
                aria-disabled="true"
                className="group relative flex h-10 cursor-not-allowed items-center gap-3 rounded-md px-3 text-sm text-muted-foreground/60"
              >
                <Icon className="size-[18px] shrink-0" />
                {label(m[key])}
                {collapsed ? (
                  <span className="sr-only">({m.soonBadge})</span>
                ) : (
                  <span className="ml-auto rounded-[4px] border border-border px-1.5 py-px font-mono text-[10px] uppercase tracking-wide text-muted-foreground/75">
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

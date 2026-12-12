'use client'

import Link from 'next/link'
import type { PointerEvent } from 'react'
import { useMessages } from '../../../i18n/client'
import { profileInitials } from '../../account/profile/profile-initials'
import { BRAND_NAME } from '../../layout/logo'
import { LogoLockup } from '../../layout/logo-lockup'
import { useNavSession } from '../../layout/nav/nav-session'
import { IconArrowLeft, IconSidebar } from '../admin-icons'
import { SidebarNav } from './sidebar-nav'

/* The liquid-glass sidebar: a frosted panel floating over the drifting
   backdrop, with a soft highlight that follows the pointer across the glass.
   It folds down to an icon rail and back; on phones the same content opens
   as a drawer (`variant="drawer"`). */
export function AdminSidebar({
  collapsed,
  onToggle,
  variant = 'rail',
  onNavigate,
}: {
  collapsed: boolean
  onToggle?: () => void
  variant?: 'rail' | 'drawer'
  onNavigate?: () => void
}) {
  const m = useMessages().admin.shell
  const { user } = useNavSession()
  const name = user?.name || user?.email || BRAND_NAME
  const narrow = variant === 'rail' && collapsed

  const shine = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - box.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - box.top}px`)
  }

  return (
    <aside
      onPointerMove={shine}
      data-collapsed={narrow ? '' : undefined}
      className={`group/glass relative flex h-full flex-col rounded-[28px] border border-border/60 bg-card/55 p-3 shadow-[0_24px_70px_-30px_var(--color-primary),inset_0_1px_0_color-mix(in_oklab,var(--color-primary-foreground)_30%,transparent)] backdrop-blur-2xl backdrop-saturate-150 transition-[width] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] [--mx:50%] [--my:0px] ${variant === 'rail' ? (narrow ? 'w-[76px]' : 'w-[264px]') : 'w-full'}`}
    >
      {/* the glass: a sheen along the top and light that follows the pointer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
      >
        <span className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-primary-foreground/12 to-transparent" />
        <span className="absolute inset-0 bg-[radial-gradient(220px_circle_at_var(--mx)_var(--my),color-mix(in_oklab,var(--color-primary)_16%,transparent),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover/glass:opacity-100" />
      </span>
      <div className="relative flex h-12 items-center gap-2 overflow-hidden px-2">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2 rounded-sm text-lg font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogoLockup name={BRAND_NAME} />
        </Link>
        <span
          className={`rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary transition-opacity ${narrow ? 'opacity-0' : ''}`}
        >
          {m.brandTag}
        </span>
      </div>
      <div className={`relative mt-6 flex-1 ${narrow ? 'overflow-visible' : 'overflow-y-auto'}`}>
        <SidebarNav collapsed={narrow} onNavigate={onNavigate} />
      </div>
      <div className="relative mt-4 flex flex-col gap-2 border-t border-border/60 pt-3">
        <Link
          href="/"
          aria-label={narrow ? m.backToSite : undefined}
          className="flex h-10 items-center gap-3 rounded-[14px] px-3 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconArrowLeft className="size-5 shrink-0" />
          <span className={`whitespace-nowrap transition-opacity ${narrow ? 'opacity-0' : ''}`}>
            {m.backToSite}
          </span>
        </Link>
        <div className="flex items-center gap-3 rounded-[18px] bg-muted/50 p-2">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-45 from-violet-600 to-violet-400 text-xs font-semibold text-primary-foreground">
            {profileInitials(user?.name ?? '', user?.email ?? 'A')}
          </span>
          <span className={`flex min-w-0 flex-col transition-opacity ${narrow ? 'opacity-0' : ''}`}>
            <span className="truncate text-sm font-medium text-foreground">{name}</span>
            <span className="truncate text-xs text-muted-foreground">{m.adminRole}</span>
          </span>
        </div>
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? m.expand : m.collapse}
            aria-expanded={!collapsed}
            className="absolute -top-px right-1 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground shadow-md transition-[color,transform] hover:scale-105 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex"
          >
            <IconSidebar className="size-4" />
          </button>
        ) : null}
      </div>
    </aside>
  )
}

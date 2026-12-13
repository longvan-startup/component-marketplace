'use client'

import Link from 'next/link'
import { useMessages } from '../../../i18n/client'
import { profileInitials } from '../../account/profile/profile-initials'
import { BRAND_NAME } from '../../layout/logo'
import { LogoLockup } from '../../layout/logo-lockup'
import { useNavSession } from '../../layout/nav/nav-session'
import { useAdminData } from '../admin-data'
import { IconArrowLeft } from '../admin-icons'
import { SidebarNav } from './sidebar-nav'

const MARK_BLOCKS = [
  { place: 'left-0 top-[12px]', color: 'bg-primary-light' },
  { place: 'left-[6px] top-[6px]', color: 'bg-primary' },
  { place: 'left-[12px] top-0', color: 'bg-primary-dark' },
] as const

/* Docked architectural sidebar: flush solid card surface with a 1px hairline
   divider, folding cleanly to a 64px icon rail with a centered 3-block mark. */
export function AdminSidebar({
  collapsed,
  variant = 'rail',
  onNavigate,
}: {
  collapsed: boolean
  variant?: 'rail' | 'drawer'
  onNavigate?: () => void
}) {
  const m = useMessages().admin.shell
  const { user } = useNavSession()
  const { items, status } = useAdminData()
  const liveCount = items.filter((item) => item.isPublished).length
  const name = user?.name || user?.email || BRAND_NAME
  const narrow = variant === 'rail' && collapsed

  return (
    <aside
      data-collapsed={narrow ? '' : undefined}
      className={`flex h-full flex-col border-r border-border bg-card transition-[width] duration-300 ease-out ${variant === 'rail' ? (narrow ? 'w-[64px]' : 'w-[244px]') : 'w-full'}`}
    >
      <div
        className={`flex h-14 shrink-0 items-center gap-2.5 overflow-x-clip border-b border-border ${narrow ? 'justify-center px-0' : 'px-[19px]'}`}
      >
        <Link
          href="/admin"
          onClick={onNavigate}
          aria-label={narrow ? BRAND_NAME : undefined}
          className="flex min-w-0 items-center gap-2 rounded-sm text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {narrow ? (
            <span aria-hidden="true" className="relative block size-[22px] shrink-0">
              {MARK_BLOCKS.map((block) => (
                <span
                  key={block.color}
                  className={`absolute size-[10px] rounded-[2.5px] ${block.place} ${block.color}`}
                />
              ))}
            </span>
          ) : (
            <LogoLockup name={BRAND_NAME} />
          )}
        </Link>
        {narrow ? null : (
          <span className="shrink-0 rounded-[4px] border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {m.brandTag}
          </span>
        )}
      </div>
      <div className={`flex-1 px-2.5 py-4 ${narrow ? 'overflow-visible' : 'overflow-y-auto'}`}>
        <SidebarNav collapsed={narrow} onNavigate={onNavigate} />
      </div>
      <div className="flex flex-col gap-2 border-t border-border p-2.5">
        {status === 'ready' && !narrow ? (
          <div className="flex items-center justify-between rounded-md border border-border/80 bg-muted/40 px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            <span className="inline-flex items-center gap-2 text-foreground">
              <span aria-hidden="true" className="size-2 rounded-[2px] bg-accent" />
              {m.liveCounter(liveCount, items.length)}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {items.length ? Math.round((liveCount / items.length) * 100) : 0}%
            </span>
          </div>
        ) : null}
        <Link
          href="/"
          aria-label={narrow ? m.backToSite : undefined}
          className="group relative flex h-9 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconArrowLeft className="size-4 shrink-0" />
          <span
            className={`whitespace-nowrap transition-[opacity,translate] duration-150 ${narrow ? 'pointer-events-none absolute left-full z-50 ml-3 -translate-x-1 rounded-[5px] bg-foreground px-2.5 py-1 text-xs font-medium text-background opacity-0 shadow-md group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100' : ''}`}
          >
            {m.backToSite}
          </span>
        </Link>
        <div
          className={`flex items-center gap-2.5 overflow-hidden rounded-md border border-border/80 bg-muted/40 p-1.5 ${narrow ? 'justify-center border-transparent bg-transparent px-0' : ''}`}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card font-mono text-xs font-semibold text-foreground">
            {profileInitials(user?.name ?? '', user?.email ?? 'A')}
          </span>
          {narrow ? null : (
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-medium text-foreground">{name}</span>
              <span className="truncate font-mono text-[11px] text-muted-foreground">
                {m.adminRole}
              </span>
            </span>
          )}
        </div>
      </div>
    </aside>
  )
}

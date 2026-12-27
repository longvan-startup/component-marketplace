'use client'

import { BRAND_NAME } from '@marketplace/web-kit/brand/logo'
import { LogoLockup } from '@marketplace/web-kit/brand/logo-lockup'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { profileInitials } from '@marketplace/web-kit/session/profile-initials'
import { IconSearch } from '@marketplace/web-kit/ui/icons'
import Link from 'next/link'
import { Suspense } from 'react'
import { useMessages } from '../../i18n/client'
import { IconSignOut } from '../admin-icons'
import { SidebarNav } from './sidebar-nav'

/* The second panel: brand, command search, navigation and who is signed in.
   Docked beside the rail on wide screens, a left sheet on phones. */
export function AdminSidebar({
  onOpenCommand,
  onNavigate,
}: {
  onOpenCommand: () => void
  onNavigate?: () => void
}) {
  const m = useMessages().shell
  const { user, signOut, pendingAction } = useNavSession()
  const name = user?.name || user?.email || BRAND_NAME

  return (
    <aside className="flex h-full w-full flex-col gap-2 overflow-hidden rounded-[18px] bg-admin-panel p-2.5 shadow-admin">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-lg px-1 py-1 text-base font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <LogoLockup name={BRAND_NAME} />
        <span className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          {m.brandTag}
        </span>
      </Link>
      <button
        type="button"
        onClick={onOpenCommand}
        aria-keyshortcuts="Meta+K Control+K"
        className="flex min-h-9 items-center gap-2 rounded-xl border border-border bg-card px-2.5 text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IconSearch className="size-4 shrink-0" />
        <span className="truncate">{m.searchShort}</span>
        <kbd className="ml-auto rounded border border-border px-1 font-mono text-[10px]">
          Ctrl K
        </kbd>
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Suspense fallback={null}>
          <SidebarNav onNavigate={onNavigate} />
        </Suspense>
      </div>
      <div className="flex items-center gap-2.5 rounded-xl bg-card p-2 shadow-admin">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground font-mono text-xs font-semibold text-background">
          {profileInitials(user?.name ?? '', user?.email ?? 'A')}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-xs font-medium text-foreground">{name}</span>
          <span className="truncate text-[11px] text-muted-foreground">{m.adminRole}</span>
        </span>
        <button
          type="button"
          onClick={() => void signOut()}
          disabled={pendingAction !== null}
          aria-label={m.signOut}
          title={m.signOut}
          className="ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          <IconSignOut className="size-4" />
        </button>
      </div>
    </aside>
  )
}

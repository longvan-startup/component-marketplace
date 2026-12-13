'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { LanguageToggle } from '../../layout/language-toggle'
import { ThemeToggle } from '../../layout/theme/theme-toggle'
import { IconMenu, IconSearch } from '../../ui/icons'
import { IconSidebar } from '../admin-icons'
import { activeAdminPage } from './nav-items'

/* Flush sticky command header: mobile drawer trigger or desktop rail toggle,
   monospace breadcrumb, keyboard command palette trigger, and theme/language
   switches. */
export function AdminTopbar({
  collapsed,
  onToggleSidebar,
  onOpenMenu,
  onOpenCommand,
}: {
  collapsed: boolean
  onToggleSidebar: () => void
  onOpenMenu: () => void
  onOpenCommand: () => void
}) {
  const m = useMessages().admin.shell
  const page = activeAdminPage(usePathname())
  const [shortcut, setShortcut] = useState('Ctrl K')
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut('⌘K')
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2.5 border-b border-border bg-background/95 px-3 backdrop-blur-sm sm:px-6">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={m.openMenu}
        className="inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
      >
        <IconMenu className="size-5" />
      </button>
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label={collapsed ? m.expand : m.collapse}
        aria-expanded={!collapsed}
        className="hidden size-9 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
      >
        <IconSidebar className="size-4" />
      </button>
      <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />
      <p className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
        <span className="font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground">
          {m.brandTag}
        </span>
        <span aria-hidden="true" className="font-mono text-xs text-muted-foreground/50">
          /
        </span>
        <span className="truncate font-medium text-foreground">{m[page]}</span>
      </p>
      <button
        type="button"
        onClick={onOpenCommand}
        aria-label={m.search}
        aria-keyshortcuts="Meta+K Control+K"
        className="ml-auto flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:max-w-72"
      >
        <IconSearch className="size-4 shrink-0" />
        <span className="truncate">{m.search}</span>
        <kbd className="ml-auto hidden rounded-[4px] border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
          {shortcut}
        </kbd>
      </button>
      <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />
      <ThemeToggle className="size-10 rounded-md! sm:size-9" />
      <LanguageToggle className="hidden sm:inline-flex" />
    </header>
  )
}

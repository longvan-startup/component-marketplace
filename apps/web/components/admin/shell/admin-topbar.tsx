'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { LanguageToggle } from '../../layout/language-toggle'
import { ThemeToggle } from '../../layout/theme/theme-toggle'
import { IconMenu, IconSearch } from '../../ui/icons'
import { activeAdminPage } from './nav-items'

/* The glass bar over the content: the menu button on phones, where you are,
   the command menu (⌘K or Ctrl K), and the theme and language switches. */
export function AdminTopbar({
  onOpenMenu,
  onOpenCommand,
}: {
  onOpenMenu: () => void
  onOpenCommand: () => void
}) {
  const m = useMessages().admin.shell
  const page = activeAdminPage(usePathname())
  // The shortcut label depends on the platform, which only the browser knows.
  const [shortcut, setShortcut] = useState('Ctrl K')
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut('⌘K')
  }, [])

  return (
    <header className="sticky top-3 z-30 flex h-14 items-center gap-2 rounded-[22px] border border-border/60 bg-card/55 px-2 shadow-[0_18px_50px_-30px_var(--color-primary)] backdrop-blur-2xl backdrop-saturate-150 sm:px-3">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={m.openMenu}
        className="inline-flex size-10 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
      >
        <IconMenu className="size-5" />
      </button>
      <p className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
        <span className="text-muted-foreground">{m.brandTag}</span>
        <span aria-hidden="true" className="text-muted-foreground/60">
          /
        </span>
        <span className="truncate font-medium text-foreground">{m[page]}</span>
      </p>
      <button
        type="button"
        onClick={onOpenCommand}
        aria-label={m.search}
        aria-keyshortcuts="Meta+K Control+K"
        className="group ml-auto flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-border/70 bg-background/50 px-3 text-sm text-muted-foreground transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-primary)_12%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:max-w-80"
      >
        <IconSearch className="size-4 shrink-0" />
        <span className="truncate">{m.search}</span>
        <kbd className="ml-auto hidden rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground sm:inline">
          {shortcut}
        </kbd>
      </button>
      <ThemeToggle />
      <LanguageToggle className="hidden sm:inline-flex" />
    </header>
  )
}

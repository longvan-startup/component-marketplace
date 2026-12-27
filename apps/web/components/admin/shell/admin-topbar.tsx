'use client'

import { LanguageToggle } from '@marketplace/web-kit/i18n/language-toggle'
import { ThemeToggle } from '@marketplace/web-kit/theme/theme-toggle'
import { IconMenu, IconSearch } from '@marketplace/web-kit/ui/icons'
import { usePathname } from 'next/navigation'
import { useMessages } from '../../../i18n/client'
import { IconSidebar } from '../admin-icons'
import { activeAdminPage } from './nav-items'

const TOOL =
  'items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'

/* The slim row at the top of the main panel: menu or panel toggle, where you
   are, and the theme and language switches. */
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

  return (
    <div className="flex items-center gap-2 px-3 pt-3 sm:px-5">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={m.openMenu}
        className={`inline-flex size-10 lg:hidden ${TOOL}`}
      >
        <IconMenu className="size-5" />
      </button>
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label={collapsed ? m.expand : m.collapse}
        aria-expanded={!collapsed}
        className={`hidden size-9 lg:inline-flex ${TOOL}`}
      >
        <IconSidebar className="size-4" />
      </button>
      <p className="min-w-0 truncate font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        <span className="hidden sm:inline">{m.brandTag} / </span>
        {m[page]}
      </p>
      <button
        type="button"
        onClick={onOpenCommand}
        aria-label={m.search}
        className={`ml-auto inline-flex size-10 lg:hidden ${TOOL}`}
      >
        <IconSearch className="size-4" />
      </button>
      <ThemeToggle className="size-10 sm:size-9 lg:ml-auto" />
      <LanguageToggle className="hidden sm:inline-flex" />
    </div>
  )
}

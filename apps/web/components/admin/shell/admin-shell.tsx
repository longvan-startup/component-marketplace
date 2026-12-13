'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { IconClose } from '../../ui/icons'
import { useAdminData } from '../admin-data'
import { ComponentDrawer } from '../editor/component-drawer'
import { AdminGate } from './admin-gate'
import { AdminSidebar } from './admin-sidebar'
import { AdminToast } from './admin-toast'
import { AdminTopbar } from './admin-topbar'
import { CommandMenu } from './command-menu'

const COLLAPSE_KEY = 'luva-admin-sidebar'

/* The admin frame: a flush docked sidebar (folds to a 64px icon rail,
   remembered per browser; opens as a left sheet on phones), a sticky hairline
   top bar, and shared overlays (command palette, inspector drawer and toast). */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const m = useMessages().admin.shell
  const { status, reload, editor } = useAdminData()
  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const drawerRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === '1')
  }, [])
  const toggle = () =>
    setCollapsed((current) => {
      window.localStorage.setItem(COLLAPSE_KEY, current ? '0' : '1')
      return !current
    })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const dialog = drawerRef.current
    if (!dialog) return
    if (menuOpen && !dialog.open) dialog.showModal()
    if (!menuOpen && dialog.open) dialog.close()
  }, [menuOpen])

  const closeCommand = useCallback(() => setCommandOpen(false), [])

  if (status !== 'loading' && status !== 'ready') {
    return <AdminGate block={status} onRetry={() => void reload()} />
  }

  return (
    <div
      data-collapsed={collapsed ? '' : undefined}
      className="group/shell min-h-dvh bg-background bg-[radial-gradient(color-mix(in_oklab,var(--color-border)_62%,transparent)_1px,transparent_1px)] bg-size-[22px_22px] text-foreground"
    >
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <AdminSidebar collapsed={collapsed} />
      </div>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the native dialog; this click only handles the backdrop */}
      <dialog
        ref={drawerRef}
        aria-label={m.openMenu}
        onClose={() => setMenuOpen(false)}
        onClick={(event) => event.target === event.currentTarget && setMenuOpen(false)}
        className="m-0 h-dvh max-h-none w-[min(280px,86vw)] max-w-none bg-transparent p-0 backdrop:bg-stage/55 motion-safe:open:animate-[admin-drawer-in_0.22s_ease-out] lg:hidden"
      >
        <div className="relative h-full">
          <AdminSidebar collapsed={false} variant="drawer" onNavigate={() => setMenuOpen(false)} />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label={m.closeMenu}
            className="absolute right-2.5 top-2 inline-flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <IconClose className="size-4" />
          </button>
        </div>
      </dialog>
      <div className="flex min-h-dvh flex-col transition-[padding] duration-300 ease-out lg:pl-[244px] lg:group-data-collapsed/shell:pl-[64px]">
        <AdminTopbar
          collapsed={collapsed}
          onToggleSidebar={toggle}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
      {commandOpen ? <CommandMenu onClose={closeCommand} /> : null}
      {editor ? <ComponentDrawer key={editor.slug ?? 'new'} slug={editor.slug} /> : null}
      <AdminToast />
    </div>
  )
}

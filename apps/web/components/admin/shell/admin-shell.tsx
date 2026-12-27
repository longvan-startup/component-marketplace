'use client'

import { IconClose } from '@marketplace/web-kit/ui/icons'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../admin-data'
import { ComponentDrawer } from '../editor/component-drawer'
import { AdminGate } from './admin-gate'
import { AdminRail } from './admin-rail'
import { AdminSidebar } from './admin-sidebar'
import { AdminToast } from './admin-toast'
import { AdminTopbar } from './admin-topbar'
import { CommandMenu } from './command-menu'

const COLLAPSE_KEY = 'luva-admin-sidebar'

/* The admin frame: a floating icon rail, a second panel that folds away
   (remembered per browser; a left sheet on phones), the main panel, and the
   shared overlays (command palette, inspector drawer and toast). */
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

  const openCommand = () => {
    setMenuOpen(false)
    setCommandOpen(true)
  }

  return (
    <div className="admin-console min-h-dvh bg-admin-canvas text-foreground lg:flex lg:gap-2.5 lg:p-2.5">
      <div className="sticky top-2.5 hidden h-[calc(100dvh-20px)] shrink-0 gap-2.5 self-start lg:flex">
        <AdminRail />
        {collapsed ? null : (
          <div className="w-[212px]">
            <AdminSidebar onOpenCommand={openCommand} />
          </div>
        )}
      </div>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the native dialog; this click only handles the backdrop */}
      <dialog
        ref={drawerRef}
        aria-label={m.openMenu}
        onClose={() => setMenuOpen(false)}
        onClick={(event) => event.target === event.currentTarget && setMenuOpen(false)}
        className="m-0 h-dvh max-h-none w-[min(280px,86vw)] max-w-none bg-transparent p-2 backdrop:bg-stage/55 motion-safe:open:animate-[admin-drawer-in_0.22s_ease-out] lg:hidden"
      >
        <div className="relative h-full">
          <AdminSidebar onOpenCommand={openCommand} onNavigate={() => setMenuOpen(false)} />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label={m.closeMenu}
            className="absolute right-2 top-2 inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <IconClose className="size-4" />
          </button>
        </div>
      </dialog>
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col bg-admin-panel lg:min-h-[calc(100dvh-20px)] lg:rounded-[18px] lg:shadow-admin">
        <AdminTopbar
          collapsed={collapsed}
          onToggleSidebar={toggle}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenCommand={openCommand}
        />
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-3 pb-8 pt-3 sm:px-5">
          {children}
        </main>
      </div>
      {commandOpen ? <CommandMenu onClose={closeCommand} /> : null}
      {editor ? <ComponentDrawer key={editor.slug ?? 'new'} slug={editor.slug} /> : null}
      <AdminToast />
    </div>
  )
}

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { IconClose } from '../../ui/icons'
import { useAdminData } from '../admin-data'
import { ComponentDrawer } from '../editor/component-drawer'
import { AdminBackdrop } from './admin-backdrop'
import { AdminGate } from './admin-gate'
import { AdminSidebar } from './admin-sidebar'
import { AdminToast } from './admin-toast'
import { AdminTopbar } from './admin-topbar'
import { CommandMenu } from './command-menu'

const COLLAPSE_KEY = 'luva-admin-sidebar'

/* The admin frame: drifting backdrop, floating glass sidebar (folds to an icon
   rail, remembered per browser; a drawer on phones), the top bar, and the
   shared overlays — command menu, create/edit drawer and toast. While the
   admin cannot open, a gate takes the whole screen instead. */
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
    return (
      <>
        <AdminBackdrop />
        <AdminGate block={status} onRetry={() => void reload()} />
      </>
    )
  }

  return (
    <div data-collapsed={collapsed ? '' : undefined} className="group/shell min-h-dvh">
      <AdminBackdrop />
      <div className="fixed inset-y-3 left-3 z-40 hidden lg:block">
        <AdminSidebar collapsed={collapsed} onToggle={toggle} />
      </div>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the native dialog; this click only handles the backdrop */}
      <dialog
        ref={drawerRef}
        aria-label={m.openMenu}
        onClose={() => setMenuOpen(false)}
        onClick={(event) => event.target === event.currentTarget && setMenuOpen(false)}
        className="m-0 h-dvh max-h-none w-[min(320px,calc(100vw-32px))] max-w-none bg-transparent p-3 backdrop:bg-stage/50 backdrop:backdrop-blur-sm motion-safe:open:animate-[admin-drawer-in_0.45s_cubic-bezier(0.2,0.8,0.2,1)] lg:hidden"
      >
        <div className="relative h-full">
          <AdminSidebar collapsed={false} variant="drawer" onNavigate={() => setMenuOpen(false)} />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label={m.closeMenu}
            className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <IconClose className="size-5" />
          </button>
        </div>
      </dialog>
      <div className="flex min-h-dvh flex-col gap-6 px-3 pb-16 pt-3 transition-[padding] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:px-5 lg:pl-[292px] lg:group-data-collapsed/shell:pl-[104px]">
        <AdminTopbar
          onOpenMenu={() => setMenuOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <main className="mx-auto w-full max-w-6xl">{children}</main>
      </div>
      {commandOpen ? <CommandMenu onClose={closeCommand} /> : null}
      {editor ? <ComponentDrawer key={editor.slug ?? 'new'} slug={editor.slug} /> : null}
      <AdminToast />
    </div>
  )
}

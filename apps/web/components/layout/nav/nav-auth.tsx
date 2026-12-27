'use client'

import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { IconChevronRight } from '@marketplace/web-kit/ui/icons'
/**
 * NavAuth — right end of the desktop NavBar. Signed-in users get the compact
 * UserMenu pill; anonymous visitors get a clean split CTA pill (`Sign up | v`)
 * whose dropdown holds Sign in, real quick links, and Theme/Sound/Language.
 */
import Link from 'next/link'
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useDropdownMotion } from './menus/dropdown-motion'
import { NavPreferences } from './menus/nav-preferences'
import { UserMenu } from './menus/user-menu'
import { NAV_ACTIONS } from './nav-items'

const ITEM =
  'flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:bg-muted'

export function NavAuth() {
  const { user, signOut, pendingAction } = useNavSession()
  const m = useMessages().layout
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useDropdownMotion(open, menuRef)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if ('themeSwitch' in document.documentElement.dataset) return
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  if (user) {
    return <UserMenu user={user} busy={pendingAction !== null} onSignOut={() => void signOut()} />
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <div className="inline-flex h-9 shrink-0 items-stretch overflow-hidden rounded-badge bg-foreground text-background shadow-xs">
        <Link
          href={NAV_ACTIONS.register.href}
          className="inline-flex items-center whitespace-nowrap pl-4 pr-3 text-xs font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {m.nav[NAV_ACTIONS.register.key]}
        </Link>
        <span aria-hidden="true" className="my-2 w-px bg-background/20" />
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={m.moreMenu}
          onKeyDown={onKeyDown}
          onClick={() => setOpen((v) => !v)}
          className="grid w-9 cursor-pointer place-items-center transition-colors hover:bg-background/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <IconChevronRight
            className={`size-3.5 transition-transform duration-200 ${open ? '-rotate-90' : 'rotate-90'}`}
          />
        </button>
      </div>

      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-label={m.moreMenu}
        inert={!open}
        onKeyDown={onKeyDown}
        style={{ visibility: 'hidden', opacity: 0 }}
        className="absolute right-0 top-full z-50 mt-2.5 w-60 origin-top-right rounded-card border border-border bg-card p-1.5 shadow-[0_24px_56px_-16px_rgba(0,0,0,0.45)] will-change-transform"
      >
        <Link
          href={NAV_ACTIONS.login.href}
          role="menuitem"
          data-dd-item=""
          className={ITEM}
          onClick={() => setOpen(false)}
        >
          {m.nav[NAV_ACTIONS.login.key]}
        </Link>
        <Link
          href="/guides"
          role="menuitem"
          data-dd-item=""
          className={ITEM}
          onClick={() => setOpen(false)}
        >
          {m.footer.links.guides}
        </Link>
        <Link
          href="/faq"
          role="menuitem"
          data-dd-item=""
          className={ITEM}
          onClick={() => setOpen(false)}
        >
          {m.footer.links.faq}
        </Link>
        <div className="my-1.5 h-px bg-border" />
        <NavPreferences onAction={() => setOpen(false)} />
      </div>
    </div>
  )
}

'use client'

import type { AuthUser } from '@marketplace/shared'
import { IconChevronRight } from '@marketplace/web-kit/ui/icons'
import Link from 'next/link'
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { isAdminUser } from '../../../../features/auth/admin-role'
import { useMessages } from '../../../../i18n/client'
import { useDropdownMotion } from './dropdown-motion'
import { NavPreferences } from './nav-preferences'
import { UserAvatar } from './user-avatar'

const ITEM =
  'flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted disabled:opacity-60'

/* The signed-in end of the desktop NavBar: one avatar button that opens a small
   menu with the account pages and sign out, instead of a row of links. Closes on
   Escape (focus returns to the button), on a click outside and after a choice.
   Arrow keys move between the items. */
export function UserMenu({
  user,
  busy,
  onSignOut,
}: {
  user: AuthUser
  busy: boolean
  onSignOut: () => void
}) {
  const m = useMessages().layout
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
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

  const items = () =>
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      buttonRef.current?.focus()
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    if (!open) setOpen(true)
    const list = items()
    const at = list.indexOf(document.activeElement as HTMLElement)
    const step = event.key === 'ArrowDown' ? 1 : -1
    const next =
      at === -1 ? (step === 1 ? 0 : list.length - 1) : (at + step + list.length) % list.length
    requestAnimationFrame(() => (items()[next] ?? list[next])?.focus())
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={m.accountMenu}
        onKeyDown={onKeyDown}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <UserAvatar user={user} className="size-8 text-xs" />
        <span className="max-w-32 truncate">{user.name || user.email}</span>
        <IconChevronRight
          className={`size-4 text-muted-foreground transition-transform duration-200 ${open ? '-rotate-90' : 'rotate-90'}`}
        />
      </button>

      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-label={m.accountMenu}
        inert={!open}
        onKeyDown={onKeyDown}
        style={{ visibility: 'hidden', opacity: 0 }}
        className="absolute right-0 top-full z-50 mt-2.5 w-64 origin-top-right rounded-card border border-border bg-card p-1.5 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.7),0_0_0_1px_color-mix(in_srgb,var(--color-primary)_14%,transparent)] will-change-transform"
      >
        <div data-dd-item="" className="px-3 pb-2 pt-1.5">
          <p className="truncate text-sm font-semibold text-foreground">
            {user.name || user.email}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <div className="my-1 h-px bg-border" />
        <Link
          href="/account"
          role="menuitem"
          data-dd-item=""
          className={`${ITEM} text-foreground`}
          onClick={() => setOpen(false)}
        >
          {m.account}
        </Link>
        <Link
          href="/account/security"
          role="menuitem"
          data-dd-item=""
          className={`${ITEM} text-foreground`}
          onClick={() => setOpen(false)}
        >
          {m.security}
        </Link>
        {isAdminUser(user) ? (
          /* /admin redirects to the admin app, so this is a full page load. */
          <a
            href="/admin"
            role="menuitem"
            data-dd-item=""
            className={`${ITEM} text-foreground`}
            onClick={() => setOpen(false)}
          >
            {m.admin}
          </a>
        ) : null}
        <div className="my-1 h-px bg-border" />
        <NavPreferences onAction={() => setOpen(false)} />
        <div className="my-1 h-px bg-border" />
        <button
          type="button"
          role="menuitem"
          data-dd-item=""
          className={`${ITEM} text-danger`}
          disabled={busy}
          onClick={() => {
            setOpen(false)
            onSignOut()
          }}
        >
          {m.signOut}
        </button>
      </div>
    </div>
  )
}

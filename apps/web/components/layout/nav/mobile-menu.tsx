'use client'

/**
 * Mobile menu — client island (open/close state). Figma has no mobile frame,
 * so this is derived from the desktop NavBar: same links and actions, stacked
 * in a panel under the header. Closes on route change and on Escape.
 */
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { Button, buttonClasses } from '../../ui/button'
import { IconButton } from '../../ui/icon-button'
import { IconClose, IconMenu, IconSearch } from '../../ui/icons'
import { useNavSearch } from '../search/search-context'
import { NAV_ACTIONS, NAV_LINKS, NAV_SOON } from './nav-items'
import { useNavSession } from './nav-session'

export function MobileMenu() {
  const panelId = useId()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { user, signOut, pendingAction } = useNavSession()
  const { openSearch } = useNavSearch()
  const m = useMessages().layout

  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger — navigating closes the panel.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <div className="lg:hidden">
      <IconButton
        aria-expanded={open}
        aria-controls={panelId}
        label={open ? m.closeMenu : m.openMenu}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <IconClose /> : <IconMenu />}
      </IconButton>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-card px-4 pb-4 pt-3"
      >
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            openSearch({ viaKeyboard: false })
          }}
          className="flex min-h-11 w-full items-center gap-2.5 rounded-badge border border-border bg-background px-3.5 text-left text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconSearch className="shrink-0" />
          <span className="truncate">{m.searchComponents}</span>
        </button>
        <nav aria-label={m.mainNav} className="mt-3 flex flex-col">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {m.nav[link.key]}
            </Link>
          ))}
          {NAV_SOON.map((item) => (
            <span
              key={item.key}
              aria-disabled="true"
              title={m.comingSoon}
              className="inline-flex min-h-11 cursor-not-allowed items-center rounded-sm text-sm font-medium text-muted-foreground"
            >
              {m.nav[item.key]}
            </span>
          ))}
        </nav>
        {user ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
              {user.name || user.email}
            </span>
            <div className="flex items-center gap-2">
              <Link
                href="/account/security"
                className={buttonClasses({
                  variant: 'ghost',
                  size: 'md',
                  className: 'min-h-11',
                })}
              >
                {m.security}
              </Link>
              <Button
                variant="ghost"
                size="md"
                className="min-h-11"
                onClick={() => void signOut()}
                disabled={pendingAction !== null}
              >
                {pendingAction === 'signOut' ? m.signingOut : m.signOut}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Link href={NAV_ACTIONS.login.href} className={buttonClasses({ variant: 'secondary' })}>
              {m.nav[NAV_ACTIONS.login.key]}
            </Link>
            <Link href={NAV_ACTIONS.register.href} className={buttonClasses()}>
              {m.nav[NAV_ACTIONS.register.key]}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

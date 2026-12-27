'use client'

import { stripLocale } from '@marketplace/web-kit/i18n/config'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { IconChevronRight, IconSearch } from '@marketplace/web-kit/ui/icons'
import Link from 'next/link'
import { type ReactNode, useRef } from 'react'
import { isAdminUser } from '../../../../features/admin/admin-access'
import { useMessages } from '../../../../i18n/client'
import { IconShield, IconSignOut, IconUser } from '../../../account/account-icons'
import { IconOverview } from '../../../admin/admin-icons'
import { useNavSearch } from '../../search/search-context'
import { NAV_ACTIONS, NAV_LINKS, NAV_SOON } from '../nav-items'
import { NavPreferences } from './nav-preferences'
import { UserAvatar } from './user-avatar'

const ROW =
  'flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring'

/* One line of the menu: an optional icon, the label, and a chevron. */
function Row({ icon, label, active }: { icon?: ReactNode; label: string; active?: boolean }) {
  return (
    <>
      {icon ? (
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'}`}
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <IconChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </>
  )
}

/* The open mobile menu: search, the site sections (the current one lit up), and
   either the signed-in user's card with their account pages and sign out, or
   the sign-in and sign-up buttons. It drops in and its rows follow one by one;
   with reduced motion it simply appears. */
export function MobileMenuPanel({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const m = useMessages().layout
  const { user, signOut, pendingAction } = useNavSession()
  const { openSearch } = useNavSearch()
  const panelRef = useRef<HTMLDivElement>(null)
  const here = stripLocale(pathname)

  useGsapScope(panelRef, ({ gsap, qa, scope }) => {
    gsap.fromTo(
      scope,
      { y: -10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' },
    )
    gsap.fromTo(
      qa('[data-menu-row]'),
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out', stagger: 0.04, delay: 0.05 },
    )
    return undefined
  })

  return (
    <div
      ref={panelRef}
      className="absolute inset-x-0 top-full overflow-hidden rounded-b-3xl border-b border-border bg-card px-4 pb-5 pt-3 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.6)]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
      />
      <button
        type="button"
        data-menu-row=""
        onClick={() => {
          onClose()
          openSearch({ viaKeyboard: false })
        }}
        className="flex min-h-12 w-full items-center gap-2.5 rounded-2xl border border-border bg-background px-4 text-left text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IconSearch className="shrink-0" />
        <span className="truncate">{m.searchComponents}</span>
      </button>

      <nav aria-label={m.mainNav} className="mt-3 flex flex-col gap-0.5">
        {NAV_LINKS.map((link) => {
          const active = here === link.href || here.startsWith(`${link.href}/`)
          return (
            <Link
              key={link.href}
              href={link.href}
              data-menu-row=""
              aria-current={active ? 'page' : undefined}
              className={`${ROW} ${active ? 'bg-primary/12 text-primary' : 'text-foreground hover:bg-muted'}`}
            >
              <span className="min-w-0 flex-1 truncate">{m.nav[link.key]}</span>
              <IconChevronRight className="size-4 shrink-0 opacity-60" />
            </Link>
          )
        })}
        {NAV_SOON.map((item) => (
          <span
            key={item.key}
            data-menu-row=""
            aria-disabled="true"
            className={`${ROW} cursor-not-allowed text-muted-foreground`}
          >
            <span className="min-w-0 flex-1 truncate">{m.nav[item.key]}</span>
            <span className="rounded-badge bg-muted px-2.5 py-1 text-xs">{m.comingSoon}</span>
          </span>
        ))}
      </nav>

      {user ? (
        <div className="mt-4 flex flex-col gap-1 border-t border-border pt-4">
          <div
            data-menu-row=""
            className="mb-2 flex items-center gap-3 rounded-2xl bg-muted/60 p-3"
          >
            <UserAvatar user={user} className="size-11 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-foreground">
                {user.name || user.email}
              </p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Link
            href="/account"
            data-menu-row=""
            className={`${ROW} text-foreground hover:bg-muted`}
          >
            <Row
              icon={<IconUser className="size-4" />}
              label={m.account}
              active={here === '/account'}
            />
          </Link>
          <Link
            href="/account/security"
            data-menu-row=""
            className={`${ROW} text-foreground hover:bg-muted`}
          >
            <Row
              icon={<IconShield className="size-4" />}
              label={m.security}
              active={here === '/account/security'}
            />
          </Link>
          {isAdminUser(user) ? (
            <Link
              href="/admin"
              data-menu-row=""
              className={`${ROW} text-foreground hover:bg-muted`}
            >
              <Row
                icon={<IconOverview className="size-4" />}
                label={m.admin}
                active={here === '/admin' || here.startsWith('/admin/')}
              />
            </Link>
          ) : null}
          <button
            type="button"
            data-menu-row=""
            disabled={pendingAction !== null}
            onClick={() => {
              onClose()
              void signOut()
            }}
            className={`${ROW} text-danger hover:bg-danger/10 disabled:opacity-60`}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-danger/10">
              <IconSignOut className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate">
              {pendingAction === 'signOut' ? m.signingOut : m.signOut}
            </span>
          </button>
        </div>
      ) : (
        <div data-menu-row="" className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
          <Link href={NAV_ACTIONS.login.href} className={buttonClasses({ variant: 'secondary' })}>
            {m.nav[NAV_ACTIONS.login.key]}
          </Link>
          <Link href={NAV_ACTIONS.register.href} className={buttonClasses()}>
            {m.nav[NAV_ACTIONS.register.key]}
          </Link>
        </div>
      )}
      <div data-menu-row="" className="mt-3 border-t border-border pt-2">
        <NavPreferences onAction={onClose} />
      </div>
    </div>
  )
}

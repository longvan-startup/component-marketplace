'use client'

/**
 * NavAuth — the session-aware right end of the desktop NavBar. Reads the
 * Better Auth session once on mount (the cookie is HTTP-only, so only the
 * API can tell us who is signed in) and swaps the Đăng nhập / Đăng ký links
 * for one avatar button with a menu (UserMenu). Signed-out is the render
 * before the session resolves, so there is no layout jump for anonymous
 * visitors.
 */
import Link from 'next/link'
import { useMessages } from '../../../i18n/client'
import { buttonClasses } from '../../ui/button'
import { UserMenu } from './menus/user-menu'
import { NAV_ACTIONS } from './nav-items'
import { useNavSession } from './nav-session'

export function NavAuth() {
  const { user, signOut, pendingAction } = useNavSession()
  const m = useMessages().layout

  if (user) {
    return <UserMenu user={user} busy={pendingAction !== null} onSignOut={() => void signOut()} />
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href={NAV_ACTIONS.login.href}
        className={buttonClasses({ variant: 'ghost', size: 'sm' })}
      >
        {m.nav[NAV_ACTIONS.login.key]}
      </Link>
      <Link href={NAV_ACTIONS.register.href} className={buttonClasses({ size: 'sm' })}>
        {m.nav[NAV_ACTIONS.register.key]}
      </Link>
    </div>
  )
}

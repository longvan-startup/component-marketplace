/**
 * NavBar — Figma `NavBar` (10:51): sticky site header, 32px side gutter at
 * 1440. Server Component; its client parts are the sticky header frame (hides on
 * scroll down), the language and theme switches and the mobile menu island.
 * Below `lg` the links, search and actions collapse into that menu.
 */

import { Logo } from '@marketplace/web-kit/brand/logo'
import { ComingSoonLink, NavLink } from '@marketplace/web-kit/ui/nav-link'
import { getMessages } from '../../../i18n/server'
import { StickyHeader } from '../sticky-header'
import { AmbientMusicButton } from './ambient-music-button'
import { MobileMenu } from './menus/mobile-menu'
import { NavAuth } from './nav-auth'
import { NavBackdrop } from './nav-backdrop'
import { NAV_LINKS, NAV_SOON } from './nav-items'
import { NavSearch } from './nav-search'

export async function NavBar() {
  const { layout: m } = await getMessages()
  return (
    <StickyHeader>
      <NavBackdrop />
      <div className="relative mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 items-center gap-7">
          <Logo />
          <nav
            aria-label={m.mainNav}
            className="hidden items-center gap-6 whitespace-nowrap lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <NavLink key={link.href} href={link.href}>
                {m.nav[link.key]}
              </NavLink>
            ))}
            {NAV_SOON.map((item) => (
              <ComingSoonLink key={item.key} title={m.comingSoon}>
                {m.nav[item.key]}
              </ComingSoonLink>
            ))}
          </nav>
        </div>

        <div className="hidden justify-center lg:flex">
          <NavSearch />
        </div>

        <div className="hidden items-center justify-end gap-2 whitespace-nowrap lg:flex">
          <AmbientMusicButton className="size-9 border border-border/80 bg-muted/60" />
          <NavAuth />
        </div>
        <div className="flex items-center gap-1.5 lg:hidden">
          <AmbientMusicButton className="size-9 border border-border/80 bg-muted/60" />
          <MobileMenu />
        </div>
      </div>
    </StickyHeader>
  )
}

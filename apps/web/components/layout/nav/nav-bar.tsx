/**
 * NavBar — Figma `NavBar` (10:51): sticky site header, 32px side gutter at
 * 1440. Server Component; its client parts are the sticky header frame (hides on
 * scroll down), the language and theme switches and the mobile menu island.
 * Below `lg` the links, search and actions collapse into that menu.
 */
import { getMessages } from '../../../i18n/server'
import { ComingSoonLink, NavLink } from '../../ui/nav-link'
import { LanguageToggle } from '../language-toggle'
import { Logo } from '../logo'
import { StickyHeader } from '../sticky-header'
import { ThemeToggle } from '../theme/theme-toggle'
import { AmbientMusicButton } from './ambient-music-button'
import { MobileMenu } from './menus/mobile-menu'
import { NavAuth } from './nav-auth'
import { NavBackdrop } from './nav-backdrop'
import { NAV_LINKS, NAV_SOON } from './nav-items'
import { NavSearch } from './nav-search'

function NavUtilityDock() {
  return (
    <div className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-badge border border-border/80 bg-muted/65 p-0.5">
      <AmbientMusicButton />
      <ThemeToggle className="size-8 hover:bg-card" />
      <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-border/80" />
      <LanguageToggle compact />
    </div>
  )
}

export async function NavBar() {
  const { layout: m } = await getMessages()
  return (
    <StickyHeader>
      <NavBackdrop />
      <div className="relative mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-8">
        <div className="flex items-center gap-8">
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

        <div className="hidden items-center gap-2.5 whitespace-nowrap lg:flex">
          <NavSearch />
          <NavUtilityDock />
          <NavAuth />
        </div>
        <div className="flex items-center gap-1.5 lg:hidden">
          <NavUtilityDock />
          <MobileMenu />
        </div>
      </div>
    </StickyHeader>
  )
}

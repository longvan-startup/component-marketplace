/**
 * Footer — Figma `Footer` (134:3645, master 10:67). Built from components:
 * FooterBrand (logo, blurb, social row, team chip), FooterColumn (heading plus
 * links), FooterDotField (the "Dot Mountain" band) and FooterLegal (copyright
 * and legal links). Guides, FAQ and the legal page are real routes; links to
 * routes not built yet use the same NavLink look
 * with the default cursor, so they never look like dead anchors. The mail icon
 * has no address yet. There is no newsletter: sign-up already covers it.
 */

import { BRAND_NAME, Logo } from '@marketplace/web-kit/brand/logo'
import { IconSocialGitHub, IconSocialMail } from '@marketplace/web-kit/ui/icons'
import { NAV_LINK_BASE, NavLink } from '@marketplace/web-kit/ui/nav-link'
import Link from 'next/link'
import type { Messages } from '../../../i18n/messages'
import { getMessages } from '../../../i18n/server'
import { NAV_LINKS } from '../nav/nav-items'
import { FooterDotField } from './footer-dot-field'
import { TeamChip } from './team-chip'

const REPO_URL = 'https://github.com/longvan-startup/component-marketplace'

type FooterWords = Messages['layout']['footer']
type FooterLink = keyof FooterWords['links']

const COLUMNS = [
  { id: 'product', items: ['catalog', 'pricing', 'community'] },
  { id: 'company', items: ['terms', 'privacy', 'contact'] },
  { id: 'resources', items: ['guides', 'faq', 'blog'] },
] as const

const LEGAL_LINKS = ['privacy', 'terms', 'license'] as const

/* Footer-only routes: the reading pages and the anchors of /legal. */
const FOOTER_ROUTES: Partial<Record<FooterLink, string>> = {
  guides: '/guides',
  faq: '/faq',
  terms: '/legal#terms',
  privacy: '/legal#privacy',
  license: '/legal#license',
}

function routeFor(item: FooterLink): string | undefined {
  return NAV_LINKS.find((link) => link.key === item)?.href ?? FOOTER_ROUTES[item]
}

/* Planned items share the NavLink base so their hover matches live links. */
const PLANNED_CLASS = `${NAV_LINK_BASE} cursor-default text-[13px]`

function SocialRow() {
  return (
    <div className="-ml-2 flex items-center gap-2 text-muted-foreground">
      <a
        href={REPO_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub"
        className="inline-flex cursor-default rounded-badge p-2 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IconSocialGitHub />
      </a>
      <span className="inline-flex cursor-default p-2 transition-colors hover:text-primary">
        <IconSocialMail />
      </span>
    </div>
  )
}

function FooterBrand({ blurb }: { blurb: string }) {
  return (
    <div className="flex w-full max-w-[400px] shrink-0 flex-col items-start gap-3">
      <Logo size="large" />
      <p className="max-w-64 text-[13px] text-muted-foreground">{blurb}</p>
      <SocialRow />
      <TeamChip href={REPO_URL} />
    </div>
  )
}

function FooterColumn({
  title,
  items,
  words,
}: {
  title: string
  items: readonly FooterLink[]
  words: FooterWords['links']
}) {
  return (
    <nav aria-label={title} className="flex flex-col items-start gap-4">
      <p className="px-0.5 text-[13px] font-semibold text-foreground">{title}</p>
      {items.map((item) => {
        const href = routeFor(item)
        return href ? (
          <NavLink key={item} href={href} className="cursor-default text-[13px]">
            {words[item]}
          </NavLink>
        ) : (
          <span key={item} className={PLANNED_CLASS}>
            {words[item]}
          </span>
        )
      })}
    </nav>
  )
}

function FooterLegal({ words }: { words: FooterWords['links'] }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-5 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8 xl:px-[120px]">
      <p>© 2026 {BRAND_NAME}</p>
      <div className="flex flex-wrap gap-6">
        {LEGAL_LINKS.map((item) => (
          <Link
            key={item}
            href={FOOTER_ROUTES[item] ?? '/legal'}
            className="cursor-default rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {words[item]}
          </Link>
        ))}
      </div>
    </div>
  )
}

export async function Footer() {
  const words = (await getMessages()).layout.footer
  return (
    <footer data-site-nav="" className="overflow-x-clip bg-card">
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="mx-4 h-px bg-border md:mx-8 xl:mx-[120px]" />

        <div className="flex flex-col gap-10 px-4 pb-8 pt-14 md:px-8 lg:flex-row lg:gap-20 xl:px-[120px]">
          <FooterBrand blurb={words.blurb} />
          <div className="grid flex-1 grid-cols-2 gap-10 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <FooterColumn
                key={column.id}
                title={words.columns[column.id]}
                items={column.items}
                words={words.links}
              />
            ))}
          </div>
        </div>

        <div className="relative left-1/2 w-screen -translate-x-1/2">
          <FooterDotField src="/footer/9aa6b.svg" />
        </div>

        <FooterLegal words={words.links} />
      </div>
    </footer>
  )
}

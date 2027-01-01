/**
 * Shared shell of the reading pages (/guides, /faq, /legal): a narrow column
 * with the title and numbered sections. The section number is
 * the one accent, so the pages read as steps rather than a stack of cards.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { BackLink } from './back-link'

export const DOC_LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function DocPage({
  title,
  updated,
  children,
}: {
  title: string
  /** When the text last changed, where that matters. */
  updated?: string
  children: ReactNode
}) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-10 py-4">
      <header className="flex flex-col gap-3 border-b border-border pb-8">
        <BackLink />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {updated ? <p className="text-sm text-muted-foreground">{updated}</p> : null}
      </header>
      {children}
    </article>
  )
}

export function DocSection({
  id,
  index,
  title,
  children,
}: {
  id?: string
  index: number
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id ?? index}-title`} className="scroll-mt-24">
      <h2 id={`${id ?? index}-title`} className="flex items-baseline gap-3 text-xl font-semibold">
        <span className="text-sm text-primary">{String(index).padStart(2, '0')}</span>
        {title}
      </h2>
      <div className="mt-4 flex flex-col gap-3 text-sm leading-6 text-muted-foreground">
        {children}
      </div>
    </section>
  )
}

export function DocLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-6 border-t border-border pt-6">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className={DOC_LINK_CLASS}>
          {link.label}
        </Link>
      ))}
    </div>
  )
}

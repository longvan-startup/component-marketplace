'use client'

import { type ReactNode, useEffect, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { IconCode, IconDevices, IconKey } from '../account-icons'

/* The sections of the security page, by the id of their card. */
const SECTIONS = ['password', 'sessions', 'tokens'] as const
type Section = (typeof SECTIONS)[number]

const ICONS: Record<Section, ReactNode> = {
  password: <IconKey className="size-4" />,
  sessions: <IconDevices className="size-4" />,
  tokens: <IconCode className="size-4" />,
}

/* A short list of the page's sections that stays in view on wide screens and
   lights up the one being read. Only sections that are on the page are listed,
   since the cards only show for a signed-in user. */
export function SecurityNav() {
  const m = useMessages().account
  const labels: Record<Section, string> = {
    password: m.navPassword,
    sessions: m.sessions,
    tokens: m.navTokens,
  }
  const [present, setPresent] = useState<Section[]>([])
  const [active, setActive] = useState<Section | null>(null)

  useEffect(() => {
    const found = () => SECTIONS.filter((id) => document.getElementById(id))
    const update = () => {
      const next = found()
      setPresent((prev) => (prev.join() === next.join() ? prev : next))
    }
    update()
    /* the cards appear once the session is known, so look again when they do */
    const watch = new MutationObserver(update)
    watch.observe(document.body, { childList: true, subtree: true })
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive(top.target.id as Section)
      },
      { rootMargin: '-20% 0px -55% 0px' },
    )
    for (const id of present) {
      const el = document.getElementById(id)
      if (el) seen.observe(el)
    }
    return () => seen.disconnect()
  }, [present])

  if (present.length === 0) return null
  return (
    <nav aria-label={m.sectionsLabel} className="hidden lg:block">
      <ul className="sticky top-24 flex flex-col gap-1">
        {present.map((id) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              className={`flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                active === id
                  ? 'bg-primary/12 font-medium text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {ICONS[id]}
              {labels[id]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

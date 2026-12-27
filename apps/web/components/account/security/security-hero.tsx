'use client'

import { IconChevronLeft } from '@marketplace/web-kit/ui/icons'
import Link from 'next/link'
import { useMessages } from '../../../i18n/client'
import { IconShield } from '../account-icons'
import { ProfileMarks } from '../profile/profile-marks'

/* The head of the security page, in the same language as the profile hero: a
   shield in a turning ring of light, the title and what the page holds, a way
   back to the profile, and the drifting logo marks on the right. */
export function SecurityHero() {
  const m = useMessages().account
  return (
    <section className="relative overflow-hidden rounded-card border border-border bg-card px-6 py-10 sm:px-10 sm:py-12">
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
      />
      <ProfileMarks />
      <div data-profile-rise="" className="relative flex flex-col gap-5 motion-safe:opacity-0">
        <Link
          href="/account"
          className="flex w-fit items-center gap-1 rounded-full text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconChevronLeft className="size-4" />
          {m.backToAccount}
        </Link>
        <div className="flex items-center gap-5">
          <span className="relative flex size-[76px] shrink-0 items-center justify-center">
            <span
              data-profile-ring=""
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,var(--color-primary),transparent_35%,var(--color-violet-300),transparent_70%,var(--color-primary))] opacity-80"
            />
            <span className="absolute inset-[3px] rounded-full bg-card" aria-hidden="true" />
            <span className="relative flex size-16 items-center justify-center rounded-full bg-linear-45 from-violet-600 to-violet-400 text-primary-foreground">
              <IconShield className="size-7" />
            </span>
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-[22px] font-semibold leading-tight text-foreground">{m.title}</h1>
            <p className="text-sm text-muted-foreground">{m.securityIntro}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** Shared inline auth prompt and back-to-forum link for Community views. */
import Link from 'next/link'
import { useMessages } from '../../../i18n/client'

export function CommunityAuthBanner({ message }: { message?: string }) {
  const m = useMessages().community

  return (
    <div
      role="status"
      data-community-auth-prompt=""
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/35 bg-primary/10 px-4 py-3 text-xs text-foreground sm:text-sm"
    >
      <span>{message ?? m.signInToInteract}</span>
      <Link href="/login" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
        {m.signInAction}
      </Link>
    </div>
  )
}

export function BackToForumLink({ componentSlug }: { componentSlug?: string }) {
  const m = useMessages().community
  const href = componentSlug
    ? `/community?component=${encodeURIComponent(componentSlug)}`
    : '/community'
  const label = componentSlug ? m.hub.backToComponent(componentSlug) : m.backToForum

  return (
    <Link
      href={href}
      className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </Link>
  )
}

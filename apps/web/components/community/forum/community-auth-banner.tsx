'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** The sign-in prompt and the way back, shared by the Community views. */
import Link from 'next/link'
import { useMessages } from '../../../i18n/client'
import { ChevronLeftIcon } from '../hub/community-icons'

const BACK =
  'inline-flex min-h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function CommunityAuthBanner({ message }: { message?: string }) {
  const m = useMessages().community
  return (
    <div
      role="status"
      data-community-auth-prompt=""
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-4 py-3 text-sm text-foreground"
    >
      <span>{message ?? m.signInToInteract}</span>
      <Link href="/login" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
        {m.signInAction}
      </Link>
    </div>
  )
}

export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={BACK}>
      <ChevronLeftIcon />
      {label}
    </button>
  )
}

export function BackToForumLink() {
  const m = useMessages().community
  return (
    <Link href="/community" className={BACK}>
      <ChevronLeftIcon />
      {m.hub.feed}
    </Link>
  )
}

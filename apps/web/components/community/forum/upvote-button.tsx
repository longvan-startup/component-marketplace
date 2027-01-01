'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { HeartIcon } from '../hub/community-icons'
import { animateUpvotePop } from '../server/community-motion'

export function UpvoteButton({
  count,
  upvoted,
  onToggle,
}: {
  count: number
  upvoted: boolean
  onToggle: () => void
}) {
  const m = useMessages().community
  const ref = useRef<HTMLButtonElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  useGsapScope(ref, ({ gsap }) => {
    gsapRef.current = gsap
  })

  return (
    <button
      ref={ref}
      type="button"
      data-thread-upvote=""
      aria-pressed={upvoted}
      aria-label={m.upvoteLabel(count)}
      onClick={(e) => {
        onToggle()
        animateUpvotePop(gsapRef.current, e.currentTarget)
      }}
      className={`-mx-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        upvoted ? 'text-rose-500' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      <HeartIcon size={15} filled={upvoted} />
      {count}
    </button>
  )
}

'use client'

/** Press to like, press again to take it back. The other reactions come up on hover, on a
 *  long press, or with the up arrow. */
import type { ReactionKind } from '@marketplace/shared'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { useRef } from 'react'
import { REACTION_EMOJI } from '../../../features/community/reactions'
import { useMessages } from '../../../i18n/client'
import { ThumbIcon } from '../hub/community-icons'
import { animateReactionPop } from '../server/community-motion'
import { ReactionBar } from './reaction-bar'
import { useReactionBar } from './use-reaction-bar'

export function ReactionButton({
  count,
  reaction,
  named = false,
  onReact,
}: {
  count: number
  reaction: ReactionKind | undefined
  /** Shows the name of the reaction in place of the count. */
  named?: boolean
  onReact: (kind: ReactionKind | null) => void
}) {
  const m = useMessages().community.writing
  const buttonRef = useRef<HTMLButtonElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const bar = useReactionBar(buttonRef, barRef)
  useGsapScope(buttonRef, ({ gsap }) => {
    gsapRef.current = gsap
    return undefined
  })

  const choose = (kind: ReactionKind | null) => {
    bar.close()
    onReact(kind)
    /* after React has drawn the new face */
    requestAnimationFrame(() => animateReactionPop(gsapRef.current, buttonRef.current))
  }
  const focusBar = () => {
    bar.openNow()
    requestAnimationFrame(() => {
      const chosen = barRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
      const first = barRef.current?.querySelector<HTMLElement>('[data-reaction]')
      ;(chosen ?? first)?.focus()
    })
  }
  const name = m.reactions[reaction ?? 'like']

  return (
    <div className="-mx-2 inline-flex" {...bar.area}>
      <button
        ref={buttonRef}
        type="button"
        data-thread-reaction={reaction ?? ''}
        aria-pressed={reaction !== undefined}
        aria-label={`${name} (${count})`}
        {...bar.hold}
        onClick={() => {
          if (!bar.wasHeld()) choose(reaction ? null : 'like')
        }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
          event.preventDefault()
          focusBar()
        }}
        className={`inline-flex min-h-9 cursor-pointer touch-manipulation select-none items-center gap-1.5 rounded-lg px-2 text-sm tabular-nums transition-colors [-webkit-touch-callout:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          reaction ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <span
          data-reaction-face=""
          aria-hidden="true"
          className="grid size-5 place-items-center text-[17px] leading-none"
        >
          {reaction ? REACTION_EMOJI[reaction] : <ThumbIcon size={17} />}
        </span>
        {named ? name : count}
      </button>
      <ReactionBar
        ref={barRef}
        open={bar.open}
        reaction={reaction}
        onPick={(kind) => choose(kind === reaction ? null : kind)}
        onEscape={() => {
          bar.close()
          buttonRef.current?.focus()
        }}
      />
    </div>
  )
}

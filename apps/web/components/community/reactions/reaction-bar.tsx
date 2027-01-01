'use client'

/** The seven reactions in a row. They rise one after another when the bar opens. */
import { REACTION_KINDS, type ReactionKind } from '@marketplace/shared'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { type KeyboardEvent, type RefObject, useEffect, useRef } from 'react'
import { REACTION_EMOJI } from '../../../features/community/reactions'
import { useMessages } from '../../../i18n/client'

export function ReactionBar({
  ref,
  open,
  reaction,
  onPick,
  onEscape,
}: {
  ref: RefObject<HTMLDivElement | null>
  open: boolean
  reaction: ReactionKind | undefined
  onPick: (kind: ReactionKind) => void
  onEscape: () => void
}) {
  const m = useMessages().community.writing
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  useGsapScope(ref, ({ gsap }) => {
    gsapRef.current = gsap
    return undefined
  })

  useEffect(() => {
    const bar = ref.current
    if (!open || !bar || !gsapRef.current) return
    gsapRef.current.fromTo(
      bar.querySelectorAll('[data-reaction]'),
      { y: 18, scale: 0.3, opacity: 0 },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.42,
        stagger: 0.03,
        ease: 'back.out(2)',
        overwrite: 'auto',
        clearProps: 'transform,opacity',
      },
    )
  }, [open, ref])

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onEscape()
      return
    }
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    event.preventDefault()
    const faces = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-reaction]')]
    const at = faces.indexOf(document.activeElement as HTMLButtonElement)
    faces[(at + step + faces.length) % faces.length]?.focus()
  }

  return (
    <div
      ref={ref}
      popover="manual"
      role="toolbar"
      aria-label={m.reactionBar}
      onKeyDown={handleKey}
      className="m-0 overflow-visible rounded-full border border-border bg-background px-1.5 py-1 text-foreground shadow-xl"
    >
      <div className="flex">
        {REACTION_KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            data-reaction={kind}
            aria-pressed={reaction === kind}
            aria-label={m.reactions[kind]}
            onClick={() => onPick(kind)}
            className="group/face relative grid size-11 cursor-pointer place-items-center rounded-full aria-pressed:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              aria-hidden="true"
              className="origin-bottom text-[28px] leading-none transition-transform duration-200 ease-out group-hover/face:-translate-y-1 group-hover/face:scale-130 group-focus-visible/face:scale-115 motion-reduce:transition-none"
            >
              {REACTION_EMOJI[kind]}
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full mb-3 whitespace-nowrap rounded-full bg-foreground px-2 py-0.5 text-xs font-medium text-background opacity-0 transition-opacity group-hover/face:opacity-100 group-focus-visible/face:opacity-100"
            >
              {m.reactions[kind]}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

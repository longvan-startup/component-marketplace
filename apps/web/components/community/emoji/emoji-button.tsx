'use client'

/** Opens the emoji picker. The list of emoji loads the first time it opens. */
import { lazy, Suspense, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { SmileIcon } from '../hub/community-icons'
import { placePopover } from '../reactions/place-popover'

const EmojiPanel = lazy(() => import('./emoji-panel'))

export function EmojiButton({
  className,
  onPick,
}: {
  className: string
  onPick: (char: string) => void
}) {
  const m = useMessages().community.writing
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        data-emoji-button=""
        aria-label={m.addEmoji}
        title={m.addEmoji}
        aria-expanded={open}
        onClick={() => panelRef.current?.togglePopover({ source: buttonRef.current ?? undefined })}
        className={className}
      >
        <SmileIcon />
      </button>
      <div
        ref={panelRef}
        popover="auto"
        role="dialog"
        aria-label={m.addEmoji}
        onToggle={(event) => {
          const shown = event.newState === 'open'
          setOpen(shown)
          if (shown && buttonRef.current) placePopover(event.currentTarget, buttonRef.current)
        }}
        className="m-0 h-[min(380px,60dvh)] w-[min(344px,calc(100vw-16px))] overflow-hidden rounded-2xl border border-border bg-background p-0 text-foreground shadow-2xl"
      >
        {open ? (
          <Suspense fallback={null}>
            <EmojiPanel onPick={onPick} />
          </Suspense>
        ) : null}
      </div>
    </>
  )
}

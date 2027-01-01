'use client'

/** Pictures at full size. They sit in one row that snaps, so a swipe, the arrow keys and
 *  the buttons all do the same thing. */
import type { CommunityAttachment } from '@marketplace/shared'
import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useModalLifecycle } from '../../effects/use-modal-lifecycle'
import { CloseIcon } from '../hub/community-icons'

const ROUND =
  'grid size-11 cursor-pointer place-items-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:invisible'

export function PictureViewer({
  pictures,
  startAt,
  onClose,
}: {
  pictures: readonly CommunityAttachment[]
  startAt: number
  /** Keep this function the same between renders. */
  onClose: () => void
}) {
  const m = useMessages().community.writing
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(startAt)
  const requestClose = useModalLifecycle(dialogRef, panelRef, onClose)

  useEffect(() => {
    const row = rowRef.current
    if (row) row.scrollTo({ left: startAt * row.clientWidth, behavior: 'instant' })
  }, [startAt])

  const go = (step: number) => {
    const row = rowRef.current
    if (row) row.scrollTo({ left: (at + step) * row.clientWidth, behavior: 'smooth' })
  }
  const many = pictures.length > 1

  return (
    <dialog
      ref={dialogRef}
      aria-label={m.picture(at + 1, pictures.length)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1)
        if (event.key === 'ArrowLeft') go(-1)
      }}
      className="m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-black/85"
    >
      <div ref={panelRef} className="relative size-full">
        <div
          ref={rowRef}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget
            setAt(Math.round(scrollLeft / clientWidth))
          }}
          className="flex size-full snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]"
        >
          {pictures.map(({ id, url, width, height }, index) => (
            <div
              key={id}
              onPointerUp={(event) => {
                if (event.target === event.currentTarget && event.pointerType === 'mouse') {
                  requestClose()
                }
              }}
              className="grid size-full shrink-0 snap-center place-items-center p-3 sm:p-10"
            >
              {/* biome-ignore lint/performance/noImgElement: uploads are already shrunk, and come from the API host */}
              <img
                src={url}
                alt={m.picture(index + 1, pictures.length)}
                width={width}
                height={height}
                className="h-auto max-h-[calc(100dvh-96px)] w-auto max-w-full rounded-lg"
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-label={m.closePicture}
          onClick={requestClose}
          className={`${ROUND} absolute right-3 top-3`}
        >
          <CloseIcon />
        </button>
        {many ? (
          <>
            <button
              type="button"
              aria-label={m.previousPicture}
              disabled={at === 0}
              onClick={() => go(-1)}
              className={`${ROUND} absolute left-3 top-1/2 -translate-y-1/2 max-sm:hidden`}
            >
              <Chevron d="m15 5-7 7 7 7" />
            </button>
            <button
              type="button"
              aria-label={m.nextPicture}
              disabled={at === pictures.length - 1}
              onClick={() => go(1)}
              className={`${ROUND} absolute right-3 top-1/2 -translate-y-1/2 max-sm:hidden`}
            >
              <Chevron d="m9 5 7 7-7 7" />
            </button>
            <p
              aria-hidden="true"
              className="absolute inset-x-0 bottom-4 text-center text-sm tabular-nums text-white"
            >
              {at + 1}/{pictures.length}
            </p>
          </>
        ) : null}
      </div>
    </dialog>
  )
}

function Chevron({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

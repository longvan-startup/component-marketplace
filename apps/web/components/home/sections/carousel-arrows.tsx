'use client'

import { useMessages } from '../../../i18n/client'
import { IconButton } from '../../ui/icon-button'
import { IconChevronLeft, IconChevronRight } from '../../ui/icons'

/** The previous and next buttons of the featured row. */
export function CarouselArrows({
  atStart,
  atEnd,
  onStep,
}: {
  atStart: boolean
  atEnd: boolean
  onStep: (direction: 1 | -1) => void
}) {
  const m = useMessages().home
  return (
    <div className="flex shrink-0 gap-2">
      <IconButton
        label={m.previous}
        disabled={atStart}
        onClick={() => onStep(-1)}
        className="border border-border"
      >
        <IconChevronLeft />
      </IconButton>
      <IconButton
        label={m.next}
        disabled={atEnd}
        onClick={() => onStep(1)}
        className="border border-border"
      >
        <IconChevronRight />
      </IconButton>
    </div>
  )
}

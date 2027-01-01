'use client'

/** When the bar of reactions opens and closes: resting the mouse on the button, holding a
 *  finger on it, or an arrow key. */
import { type RefObject, useEffect, useRef, useState } from 'react'
import { placePopover } from './place-popover'

const OPEN_AFTER = 350
const CLOSE_AFTER = 260

export function useReactionBar(
  buttonRef: RefObject<HTMLButtonElement | null>,
  barRef: RefObject<HTMLDivElement | null>,
) {
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  /** A held finger ends in a click, which must not count as a like. */
  const held = useRef(false)

  const later = (next: boolean, delay: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(next), delay)
  }
  const close = () => {
    window.clearTimeout(timer.current)
    setOpen(false)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    const bar = barRef.current
    const button = buttonRef.current
    if (!open || !bar || !button) return
    bar.showPopover()
    placePopover(bar, button)
    const leave = () => setOpen(false)
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !bar.contains(event.target)) leave()
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('scroll', leave, true)
    window.addEventListener('resize', leave)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('scroll', leave, true)
      window.removeEventListener('resize', leave)
      if (bar.isConnected) bar.hidePopover()
    }
  }, [open, barRef, buttonRef])

  return {
    open,
    close,
    openNow: () => setOpen(true),
    /** For the element around the button and the bar. */
    area: {
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType === 'mouse') later(true, OPEN_AFTER)
      },
      onPointerLeave: (event: React.PointerEvent) => {
        if (event.pointerType === 'mouse') later(false, CLOSE_AFTER)
      },
    },
    /** For the button itself. */
    hold: {
      onPointerDown: (event: React.PointerEvent) => {
        held.current = false
        if (event.pointerType === 'mouse') return
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => {
          held.current = true
          setOpen(true)
        }, OPEN_AFTER)
      },
      onPointerUp: () => window.clearTimeout(timer.current),
      onPointerCancel: () => window.clearTimeout(timer.current),
      onContextMenu: (event: React.MouseEvent) => {
        if (held.current) event.preventDefault()
      },
    },
    /** True once after a hold: the click that follows it means nothing. */
    wasHeld: () => {
      const was = held.current
      held.current = false
      return was
    },
  }
}

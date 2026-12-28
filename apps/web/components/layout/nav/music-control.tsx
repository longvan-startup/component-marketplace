'use client'

/**
 * The header's music button with its volume panel. A mouse opens the panel by
 * hovering and the keyboard by focusing; a click still turns the music on or
 * off. Touch has no hover, so while music plays the first tap opens the panel.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useAmbient } from '../../../features/audio/ambient-context'
import { useMessages } from '../../../i18n/client'
import { AmbientMusicButton } from './ambient-music-button'
import { useDropdownMotion } from './menus/dropdown-motion'
import { MusicVolume } from './music-volume'

/** Time to cross the gap between the button and the panel. */
const CLOSE_DELAY_MS = 220

export function MusicControl() {
  const m = useMessages().layout
  const { playing, toggle } = useAmbient()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLFieldSetElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const touchRef = useRef(false)

  useDropdownMotion(open, panelRef)

  const show = useCallback(() => {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }, [])
  const hideSoon = useCallback(() => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS)
  }, [])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (panelRef.current?.contains(document.activeElement)) {
        rootRef.current?.querySelector('button')?.focus()
      }
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    if (event.buttons === 0) {
      hideSoon()
      return
    }
    // Still dragging the slider: decide when the mouse button is released.
    window.addEventListener(
      'pointerup',
      (up) => {
        if (!rootRef.current?.contains(up.target as Node)) hideSoon()
      },
      { once: true },
    )
  }

  const onPress = () => {
    const openOnly = touchRef.current && !open && playing
    if (!openOnly) toggle()
    if (touchRef.current) show()
  }

  return (
    <fieldset
      ref={rootRef}
      aria-label={m.musicVolume}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') show()
      }}
      onPointerLeave={onPointerLeave}
      onPointerDownCapture={(event) => {
        touchRef.current = event.pointerType !== 'mouse'
      }}
      onKeyDownCapture={() => {
        touchRef.current = false
      }}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) show()
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hideSoon()
      }}
    >
      <AmbientMusicButton
        className="size-9 border border-border/80 bg-muted/60"
        onPress={onPress}
      />
      <div
        ref={panelRef}
        inert={!open}
        style={{ visibility: 'hidden', opacity: 0 }}
        className="absolute right-0 top-full z-50 mt-2.5 w-56 origin-top-right rounded-card border border-border bg-card px-3 pb-1.5 pt-3 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.7),0_0_0_1px_color-mix(in_srgb,var(--color-primary)_14%,transparent)] will-change-transform"
      >
        <MusicVolume />
      </div>
    </fieldset>
  )
}

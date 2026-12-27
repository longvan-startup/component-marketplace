'use client'

import type { GsapScopeApi } from '@marketplace/web-kit/lib/gsap'
import { tweenTo } from '@marketplace/web-kit/lib/gsap'
/**
 * GSAP motion choreography for demo tuning sliders: entrance stagger,
 * continuous flowing light beam + pulsing leading glow on the violet track,
 * and tactile spring tilt / pulse feedback while scrubbing the Luva block thumb.
 */
import { useEffect, useRef, useState } from 'react'

export function playKnobTracks(
  gsap: GsapScopeApi['gsap'],
  rows: Element[],
  beams: Element[],
  glows: Element[],
) {
  if (rows.length) {
    gsap.fromTo(
      rows,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, stagger: 0.055, ease: 'power3.out' },
    )
  }

  beams.forEach((beam, index) => {
    gsap.fromTo(
      beam,
      { xPercent: -135 },
      {
        xPercent: 270,
        duration: 1.85,
        delay: index * 0.3,
        repeat: -1,
        repeatDelay: 0.5,
        ease: 'power1.inOut',
      },
    )
  })

  glows.forEach((glow, index) => {
    gsap.to(glow, {
      opacity: 1,
      scaleX: 1.35,
      transformOrigin: 'right center',
      duration: 1.2,
      delay: index * 0.25,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    })
  })
}

export function pulseKnobScrub(params: {
  badge: HTMLSpanElement | null
  pulse: HTMLSpanElement | null
  thumb: HTMLSpanElement | null
  dir: number
  settleRef: { current: number | null }
}) {
  const { badge, pulse, thumb, dir, settleRef } = params

  if (badge) {
    tweenTo(badge, {
      scale: 1.14,
      duration: 0.1,
      ease: 'power2.out',
      onComplete: () => {
        if (badge.isConnected) tweenTo(badge, { scale: 1, duration: 0.2, ease: 'back.out(2)' })
      },
    })
  }

  if (pulse) {
    tweenTo(pulse, {
      opacity: 0.95,
      duration: 0.08,
      ease: 'power2.out',
      onComplete: () => {
        if (pulse.isConnected) tweenTo(pulse, { opacity: 0, duration: 0.28 })
      },
    })
  }

  if (thumb && dir !== 0) {
    tweenTo(thumb, { rotate: dir * 9, duration: 0.12, ease: 'power2.out' })
    if (settleRef.current) window.clearTimeout(settleRef.current)
    settleRef.current = window.setTimeout(() => {
      if (thumb.isConnected) {
        tweenTo(thumb, { rotate: 0, duration: 0.32, ease: 'back.out(2.4)' })
      }
    }, 110)
  }
}

export function settleKnobThumb(thumb: HTMLSpanElement | null) {
  if (thumb) tweenTo(thumb, { rotate: 0, duration: 0.3, ease: 'back.out(2.4)' })
}

export function useKnobScrub(value: number, onChange: (next: number) => void) {
  const [dragging, setDragging] = useState(false)
  const badgeRef = useRef<HTMLSpanElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const pulseRef = useRef<HTMLSpanElement>(null)
  const lastValRef = useRef(value)
  const settleRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (settleRef.current) window.clearTimeout(settleRef.current)
    },
    [],
  )

  const handleInput = (nextValue: number) => {
    const dir = Math.sign(nextValue - lastValRef.current)
    lastValRef.current = nextValue
    onChange(nextValue)
    pulseKnobScrub({
      badge: badgeRef.current,
      pulse: pulseRef.current,
      thumb: thumbRef.current,
      dir,
      settleRef,
    })
  }

  const startDrag = () => setDragging(true)
  const endDrag = () => {
    setDragging(false)
    settleKnobThumb(thumbRef.current)
  }

  return { dragging, badgeRef, thumbRef, pulseRef, handleInput, startDrag, endDrag }
}

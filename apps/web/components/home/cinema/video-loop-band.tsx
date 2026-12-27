'use client'

import { prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Pure full-bleed 3D studio video loop above the Sand Portraits and Footer.
 * Plays automatically when visible unless paused by the user or reduced-motion
 * preference; keeps the visual clean with a minimal WCAG 2.2.2 pause toggle.
 */
import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'

export function VideoLoopBand() {
  const m = useMessages().home
  const videoRef = useRef<HTMLVideoElement>(null)
  const [userPaused, setUserPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const reduced = prefersReducedMotion()
    setReducedMotion(reduced)
    if (reduced) setUserPaused(true)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (userPaused || reducedMotion) {
      video.pause()
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [userPaused, reducedMotion])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (userPaused) {
      setReducedMotion(false)
      setUserPaused(false)
      void video.play().catch(() => {})
    } else {
      setUserPaused(true)
      video.pause()
    }
  }

  return (
    <section
      aria-label={m.videoLabel}
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden border-y border-white/10 bg-[#040309]"
    >
      <div className="relative mx-auto aspect-video w-full max-w-[calc(82svh*16/9)]">
        <video
          ref={videoRef}
          src="/home/studio-reel.mp4"
          poster="/home/studio-reel-poster.jpg"
          muted
          loop
          playsInline
          preload="none"
          aria-label={m.videoLabel}
          className="size-full object-contain"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-linear-to-r from-[#040309] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-[#040309] to-transparent"
        />

        <button
          type="button"
          onClick={togglePlay}
          aria-label={userPaused ? m.videoPlay : m.videoPause}
          className="absolute bottom-4 right-4 z-10 inline-flex size-11 items-center justify-center rounded-badge border border-white/20 bg-zinc-950/75 text-white transition-colors hover:border-violet-400 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
        >
          {userPaused ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4.5 2.75a.5.5 0 0 1 .76-.42l8.5 5.25a.5.5 0 0 1 0 .84l-8.5 5.25a.5.5 0 0 1-.76-.42V2.75Z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <rect x="3.5" y="2.75" width="3" height="10.5" rx="0.75" />
              <rect x="9.5" y="2.75" width="3" height="10.5" rx="0.75" />
            </svg>
          )}
        </button>
      </div>
    </section>
  )
}

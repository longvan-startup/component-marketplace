'use client'

import { useEffect, useRef, useState } from 'react'
import { tweenTo } from '../../../lib/gsap'
import { useAdminData } from '../admin-data'
import { IconSpark } from '../admin-icons'

const SHOW_MS = 3200

/* A glass pill at the bottom that confirms a save or a publish, then drifts
   away. Screen readers hear it through the status role. */
export function AdminToast() {
  const { toast } = useAdminData()
  const pillRef = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const pill = pillRef.current
    if (!toast || !pill) return
    setMessage(toast.message)
    tweenTo(pill, {
      y: 0,
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      duration: 0.5,
      ease: 'back.out(2)',
    })
    const timer = window.setTimeout(() => {
      tweenTo(pill, {
        y: 24,
        opacity: 0,
        scale: 0.96,
        filter: 'blur(6px)',
        duration: 0.4,
        ease: 'power2.in',
      })
    }, SHOW_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <div
        ref={pillRef}
        role="status"
        className="flex translate-y-6 items-center gap-2 rounded-full border border-border/60 bg-card/75 px-4 py-2.5 text-sm font-medium text-foreground opacity-0 shadow-[0_20px_50px_-20px_var(--color-primary)] backdrop-blur-2xl"
      >
        <IconSpark className="size-4 text-primary" />
        {message}
      </div>
    </div>
  )
}

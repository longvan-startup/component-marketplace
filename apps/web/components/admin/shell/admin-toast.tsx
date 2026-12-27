'use client'

import { tweenTo } from '@marketplace/web-kit/lib/gsap'
import { useEffect, useRef, useState } from 'react'
import { useAdminData } from '../admin-data'
import { IconCheck } from '../admin-icons'

const SHOW_MS = 3200

/* Crisp studio status notification bar pinned to the bottom edge. Announces
   saves and publish toggles through the ARIA status role. */
export function AdminToast() {
  const { toast } = useAdminData()
  const barRef = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const bar = barRef.current
    if (!toast || !bar) return
    setMessage(toast.message)
    tweenTo(bar, { y: 0, opacity: 1, duration: 0.22, ease: 'power3.out' })
    const timer = window.setTimeout(() => {
      tweenTo(bar, { y: 12, opacity: 0, duration: 0.18, ease: 'power2.in' })
    }, SHOW_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <div
        ref={barRef}
        role="status"
        className="relative flex translate-y-3 items-center gap-2.5 overflow-hidden rounded-md border border-border bg-card py-2.5 pl-4 pr-4 text-sm font-medium text-foreground opacity-0 shadow-xl"
      >
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-accent" />
        <IconCheck className="size-4 shrink-0 text-accent" />
        <span>{message}</span>
      </div>
    </div>
  )
}

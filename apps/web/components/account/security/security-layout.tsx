'use client'

import { type ReactNode, useRef } from 'react'
import { useAccountMotion } from '../use-account-motion'
import { SecurityHero } from './security-hero'
import { SecurityNav } from './security-nav'

/* The security page frame: the hero on top, then the section list on the left
   (wide screens) beside the cards. The cards rise in after the hero. */
export function SecurityLayout({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)
  useAccountMotion(rootRef)
  return (
    <div ref={rootRef} className="flex flex-col gap-8">
      <SecurityHero />
      <div className="grid gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <SecurityNav />
        <div data-profile-rise="" className="flex min-w-0 flex-col gap-6 motion-safe:opacity-0">
          {children}
        </div>
      </div>
    </div>
  )
}

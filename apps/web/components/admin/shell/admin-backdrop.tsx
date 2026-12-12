'use client'

import { useRef } from 'react'
import { useGsapScope } from '../../../lib/gsap'
import { observeMotion } from '../../../lib/viewport-motion'

const BLOBS = [
  'left-[-10%] top-[-15%] size-[46vmax] bg-primary/22',
  'right-[-15%] top-[20%] size-[40vmax] bg-violet-400/18',
  'bottom-[-25%] left-[25%] size-[44vmax] bg-accent/12',
]

/* The light behind the glass: three large, blurred colour fields drift
   slowly under a faint grid, so the sidebar and cards have something to
   frost. The drift rests while the tab is hidden; reduced motion keeps it still. */
export function AdminBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGsapScope(rootRef, ({ gsap, qa, scope }) => {
    const drifts = qa('[data-admin-blob]').map((blob, index) =>
      gsap.to(blob, {
        x: `${index % 2 ? -8 : 10}vmax`,
        y: `${index === 1 ? 9 : -7}vmax`,
        scale: 1.15,
        duration: 16 + index * 5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      }),
    )
    return observeMotion(scope, drifts)
  })

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      {BLOBS.map((blob) => (
        <span
          key={blob}
          data-admin-blob=""
          className={`absolute rounded-full blur-[90px] will-change-transform ${blob}`}
        />
      ))}
      <span className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--color-border)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--color-border)_45%,transparent)_1px,transparent_1px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_at_30%_20%,black,transparent_70%)]" />
    </div>
  )
}

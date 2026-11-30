'use client'

/**
 * "404" built from three blocks in the logo colours. The zero has fallen out of
 * its slot; pressing it puts it back, pressing again takes it out. The blocks
 * drop in on arrival (GSAP); under reduced motion they are simply there.
 */
import { useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'

const TILE =
  'flex h-32 w-24 items-center justify-center rounded-3xl text-7xl font-bold shadow-xl sm:h-48 sm:w-36 sm:text-9xl'

export function MissingTiles() {
  const m = useMessages().common
  const scopeRef = useRef<HTMLDivElement>(null)
  const [fixed, setFixed] = useState(false)

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsap.from(qa('[data-tile]'), {
      y: -140,
      opacity: 0,
      rotation: -24,
      duration: 0.9,
      ease: 'bounce.out',
      stagger: 0.14,
    })
  })

  return (
    /* the bottom padding is where the fallen zero lands */
    <div ref={scopeRef} className="flex items-start justify-center gap-3 pb-20 pt-6 sm:gap-5">
      <span data-tile aria-hidden="true">
        <span className={`${TILE} -rotate-6 bg-primary text-primary-foreground`}>4</span>
      </span>
      <span data-tile className="relative">
        <span
          aria-hidden="true"
          className="block h-32 w-24 rounded-3xl border-2 border-dashed border-primary/50 sm:h-48 sm:w-36"
        />
        <button
          type="button"
          onClick={() => setFixed((value) => !value)}
          aria-label={fixed ? m.takeTileOut : m.putTileBack}
          className={`${TILE} absolute inset-0 cursor-pointer bg-primary-light text-stage ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background motion-safe:transition-transform motion-safe:duration-500 ${
            fixed
              ? 'translate-x-0 translate-y-0 rotate-0'
              : 'translate-x-4 translate-y-16 rotate-24 hover:rotate-12 sm:translate-x-6 sm:translate-y-20'
          }`}
        >
          0
        </button>
      </span>
      <span data-tile aria-hidden="true">
        <span className={`${TILE} rotate-6 bg-primary-dark text-primary-foreground`}>4</span>
      </span>
    </div>
  )
}

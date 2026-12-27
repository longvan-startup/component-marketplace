'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * A stack of three blocks in the logo colours that has toppled. `steady` stands
 * it up again, as a preview of what retrying should do. The blocks drop in on
 * arrival (GSAP); under reduced motion they are simply there.
 */
import { useRef } from 'react'

const BLOCK =
  'flex h-16 items-center justify-center rounded-2xl shadow-xl ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:transition-transform motion-safe:duration-500 sm:h-20'

/* top to bottom */
const BLOCKS = [
  {
    id: 'top',
    size: 'w-28 sm:w-36',
    color: 'bg-primary-light text-stage',
    fallen: 'translate-x-16 translate-y-3 rotate-24',
    mark: '!',
  },
  {
    id: 'middle',
    size: 'w-40 sm:w-52',
    color: 'bg-primary text-primary-foreground',
    fallen: '-translate-x-6 -rotate-8',
    mark: '',
  },
  {
    id: 'bottom',
    size: 'w-52 sm:w-68',
    color: 'bg-primary-dark text-primary-foreground',
    fallen: 'rotate-2',
    mark: '',
  },
]

export function BrokenStack({ steady }: { steady: boolean }) {
  const scopeRef = useRef<HTMLDivElement>(null)

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    /* from the bottom block up, so the stack builds and then settles askew */
    gsap.from(qa('[data-block]').reverse(), {
      y: -160,
      opacity: 0,
      duration: 0.9,
      ease: 'bounce.out',
      stagger: 0.18,
    })
  })

  return (
    <div ref={scopeRef} aria-hidden="true" className="flex flex-col items-center gap-1.5 py-6">
      {BLOCKS.map((block) => (
        <span key={block.id} data-block>
          <span className={`${BLOCK} ${block.size} ${block.color} ${steady ? '' : block.fallen}`}>
            <span className="text-5xl font-bold sm:text-6xl">{block.mark}</span>
          </span>
        </span>
      ))}
    </div>
  )
}

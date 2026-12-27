'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react'
import { type Bubble, driftPath, makeBubbles } from './hero-bubble-motion'

/* One GSAP tween per step of the drift path. Keep the step coarse enough to
   avoid allocating hundreds of timeline children during initial hydration. */
const STEP_S = 1.5
const PATH_S = 36

/* The purple bubbles behind the hero text. GSAP swells each bubble on its own
   rhythm and moves it along a precomputed path that bounces off the hero edges.
   Each bubble sits at its own left and top, so the static markup is already in
   place when motion is off (prefers-reduced-motion). */
export function HeroBubbles() {
  const [bubbles, setBubbles] = useState<Bubble[]>([])

  /* Layout effects run before the browser paints, so the bubbles appear at
     their random spots in the first frame instead of jumping into place. */
  useLayoutEffect(() => {
    /* keep the first list: React's dev double-run of this effect would otherwise swap
       the bubbles after GSAP had already bound to the first ones */
    setBubbles((current) => (current.length > 0 ? current : makeBubbles(window.innerWidth)))
  }, [])

  /* The layer mounts only once the bubbles exist. useGsapScope runs its setup
     once on mount, so the setup must already see the bubbles to tween them. */
  if (bubbles.length === 0) return null
  return <BubbleLayer bubbles={bubbles} />
}

function BubbleLayer({ bubbles }: { bubbles: Bubble[] }) {
  const layerRef = useRef<HTMLDivElement>(null)

  useGsapScope(layerRef, ({ gsap, qa, scope }) => {
    /* the hero is a section, the auth showcase an aside */
    const section = scope.closest('section, aside')
    if (!section) return
    const bounds = section.getBoundingClientRect()
    const anims: gsap.core.Animation[] = []
    qa<HTMLElement>('.hero-bubble').forEach((el, index) => {
      const bubble = bubbles[index]
      if (!bubble) return
      const startX = (bubble.left / 100) * bounds.width
      const startY = (bubble.top / 100) * bounds.height

      /* swell and shrink on the bubble's own rhythm; the offset starts it mid-cycle */
      const swell = gsap.fromTo(
        el,
        { scale: 1 },
        {
          scale: bubble.pulseMax,
          duration: bubble.pulseDuration / 2,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        },
      )
      swell.time(-bubble.pulseDelay)
      anims.push(swell)

      /* slow gentle tilt so the Luva blocks float like translucent 3D cubes */
      anims.push(
        gsap.fromTo(
          el,
          { rotation: bubble.rotate },
          {
            rotation: bubble.rotate + bubble.rotateDelta,
            duration: bubble.rotateDuration,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          },
        ),
      )

      /* drift: x and y are offsets from the CSS left and top, so start at 0 */
      const path = driftPath(bounds.width, bounds.height, bubble, startX, startY, PATH_S, STEP_S)
      const drift = gsap.timeline({ repeat: -1, yoyo: true })
      for (const point of path) {
        drift.to(el, { x: point.x - startX, y: point.y - startY, duration: STEP_S, ease: 'none' })
      }
      anims.push(drift)
    })
    return observeMotion(section, anims)
  })

  return (
    <div ref={layerRef} className="absolute inset-0 overflow-hidden">
      {bubbles.map((bubble) => (
        <span
          key={`${bubble.left}-${bubble.top}`}
          className="hero-bubble absolute opacity-55 will-change-transform"
          style={
            {
              left: `${bubble.left}%`,
              top: `${bubble.top}%`,
              width: bubble.size,
              height: bubble.size,
              filter: `blur(${bubble.blur}px)`,
              borderRadius: Math.round(bubble.size * 0.22),
              transform: `rotate(${bubble.rotate}deg)`,
              backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${bubble.color} 90%, white 22%), ${bubble.color} 56%, color-mix(in srgb, ${bubble.color} 72%, var(--color-violet-800)))`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

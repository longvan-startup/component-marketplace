'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { Badge } from '@marketplace/web-kit/ui/badge'
import { useLayoutEffect, useRef, useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { CatalogStage } from '../../catalog/gallery/catalog-stage'
import { ORBIT_CARD_COUNT, orbitPose } from './showcase-orbit-pose'
import { pickShowcase } from './showcase-pick'

/* One full turn of the ring, in seconds. Slow, so the cards stay readable. */
const ORBIT_S = 40
const PERSPECTIVE = 1000

/* The first paint is written into the HTML as text. A browser re-writes a long
   number such as -259.8076211353315 as -259.808 when it reads that HTML, so React
   would find the page different from what it expects and report a hydration
   mismatch. Short numbers are read back unchanged. GSAP takes the values over once
   it starts, so the rounding is invisible. */
const tidy = (value: number) => Math.round(value * 100) / 100

export type OrbitCard = {
  id: string
  name: string
  /** The author line, already worded in the page's language. */
  byline: string
  categoryLabel: string
  tierLabel?: string
  tierVariant?: 'accent' | 'success'
  /** The component itself, whose live preview fills the top of the card. */
  item: CatalogItem
}

type PlacedCard = OrbitCard & { key: string }

/* Real components of the catalog, circling an imaginary centre, each card showing
   the component's own live preview, as on /components. A fresh random draw from
   `pool` is made on every visit, in the browser, so the server page can stay
   cached. They are only shown: the whole thing ignores the pointer and is hidden
   from assistive tech (the panel around it is decorative). The box keeps its size
   before the draw, so the headline below does not move. */
export function ShowcaseOrbit({ pool }: { pool: OrbitCard[] }) {
  const [cards, setCards] = useState<PlacedCard[]>([])

  /* Runs before the first paint after hydration. The first draw is kept, so
     React's dev double-run of the effect does not swap the cards under GSAP. */
  useLayoutEffect(() => {
    setCards((current) =>
      current.length > 0 ? current : pickShowcase(pool, ORBIT_CARD_COUNT, Math.random),
    )
  }, [pool])

  return (
    <div className="pointer-events-none relative h-[420px] w-[560px] shrink-0 select-none scale-[0.55] xl:scale-[0.85] 2xl:scale-100">
      {cards.length > 0 ? <OrbitRing cards={cards} /> : null}
    </div>
  )
}

/* The ring mounts only once the cards are drawn: useGsapScope runs its setup once
   on mount, so it must already see them. With prefers-reduced-motion GSAP never
   starts and the cards stay where the first paint put them. */
function OrbitRing({ cards }: { cards: PlacedCard[] }) {
  const ringRef = useRef<HTMLDivElement>(null)

  useGsapScope(ringRef, ({ gsap, qa }) => {
    const els = qa<HTMLElement>('[data-orbit-card]')
    const spin = { angle: 0 }
    const render = () => {
      els.forEach((el, index) => {
        const pose = orbitPose(index, els.length, spin.angle)
        gsap.set(el, {
          x: pose.x,
          y: pose.y,
          scale: pose.scale,
          rotationY: pose.rotationY,
          zIndex: pose.zIndex,
          transformPerspective: PERSPECTIVE,
        })
        gsap.set(el.querySelector('[data-orbit-shade]'), { opacity: pose.shade })
      })
    }
    gsap.to(spin, { angle: 360, duration: ORBIT_S, ease: 'none', repeat: -1, onUpdate: render })
  })

  return (
    <div ref={ringRef} className="absolute inset-0">
      {cards.map((card, index) => {
        const pose = orbitPose(index, cards.length, 0)
        return (
          <div
            key={card.key}
            data-orbit-card
            className="absolute left-1/2 top-1/2 -ml-[140px] -mt-[135px] w-[280px] overflow-hidden will-change-transform rounded-card bg-card shadow-[0_24px_48px_-8px_rgba(0,0,0,0.4)]"
            style={{
              transform: `translate(${tidy(pose.x)}px, ${tidy(pose.y)}px) scale(${tidy(pose.scale)})`,
              zIndex: pose.zIndex,
            }}
          >
            {/* The preview is laid out for the taller gallery card; its top part
                is shown here. */}
            <div className="relative h-40 w-full overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-64">
                <CatalogStage item={card.item} inset="flush" />
              </div>
            </div>
            <span
              data-orbit-shade
              className="absolute inset-0 bg-stage"
              style={{ opacity: tidy(pose.shade) }}
            />
            <div className="flex flex-col gap-1.5 px-4 pb-4 pt-3.5">
              <p className="truncate text-base font-semibold leading-[22px] text-foreground">
                {card.name}
              </p>
              <p className="truncate text-sm leading-5 text-muted-foreground">{card.byline}</p>
              <div className="flex items-center gap-2 pt-2">
                <Badge>{card.categoryLabel}</Badge>
                {card.tierLabel ? <Badge variant={card.tierVariant}>{card.tierLabel}</Badge> : null}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

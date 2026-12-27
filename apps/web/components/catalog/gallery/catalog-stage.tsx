'use client'

import { GenericStagePreview } from '@marketplace/web-kit/catalog/stage/catalog-stage-pro-previews'
import {
  renderStageArt,
  resolveStageKind,
  type StageKind,
} from '@marketplace/web-kit/catalog/stage/stage-art'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { observeMotion } from '@marketplace/web-kit/lib/viewport-motion'
/**
 * Full-bleed preview stage for /components and AuthShowcase cards. Defers
 * mounting preview DOM + GSAP loops until the card scrolls near the viewport
 * (`lazy`) and pauses all looping animations automatically when offscreen.
 */
import { useEffect, useRef, useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'

export {
  isWave1Stage,
  resolveStageKind,
  type StageKind,
} from '@marketplace/web-kit/catalog/stage/stage-art'

type StageProps = {
  item: CatalogItem
  kind: StageKind
  inset: 'overlay' | 'flush'
  animate: boolean
}

function StageContent({ item, kind, inset, animate }: StageProps) {
  const innerRef = useRef<HTMLDivElement>(null)

  useGsapScope(innerRef, ({ gsap, qa, scope }) => {
    if (!animate) return undefined
    const anims: gsap.core.Animation[] = []
    const spins = qa('[data-gal-spin]')
    if (spins.length)
      anims.push(gsap.to(spins, { rotation: 360, duration: 9, ease: 'none', repeat: -1 }))
    const shimmers = qa('[data-gal-shimmer]')
    if (shimmers.length)
      anims.push(
        gsap.fromTo(
          shimmers,
          { xPercent: -130, skewX: -18 },
          { xPercent: 320, duration: 1.8, ease: 'power1.inOut', repeat: -1, repeatDelay: 1.2 },
        ),
      )
    const bars = qa('[data-poster-bar]')
    if (bars.length)
      anims.push(
        gsap.to(bars, {
          scaleY: 0.84,
          transformOrigin: '50% 100%',
          duration: 1.15,
          ease: 'sine.inOut',
          stagger: { each: 0.11, repeat: -1, yoyo: true },
        }),
      )
    const fades = qa('[data-gal-fade]')
    if (fades.length)
      anims.push(
        gsap.fromTo(
          fades,
          { y: 2, opacity: 0.82 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'sine.inOut',
            stagger: { each: 0.14, repeat: -1, yoyo: true },
          },
        ),
      )
    return observeMotion(scope, anims)
  })

  return (
    <div
      ref={innerRef}
      className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
    >
      {kind === 'generic' ? <GenericStagePreview item={item} /> : renderStageArt(kind, inset)}
    </div>
  )
}

export function CatalogStage({
  item,
  inset = 'overlay',
  lazy = true,
  animate = true,
}: {
  item: CatalogItem
  inset?: 'overlay' | 'flush'
  lazy?: boolean
  animate?: boolean
}) {
  const scopeRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(!lazy)
  const kind = resolveStageKind(item.slug)

  useEffect(() => {
    if (mounted) return
    const node = scopeRef.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setMounted(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setMounted(true)
          io.disconnect()
        }
      },
      { rootMargin: '160px 0px' },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [mounted])

  return (
    <div ref={scopeRef} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-zinc-950">
      {mounted ? (
        <StageContent item={item} kind={kind} inset={inset} animate={animate} />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(124,58,237,0.12),transparent_70%)]" />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-black/60 to-transparent" />
    </div>
  )
}

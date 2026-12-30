'use client'

/**
 * Full-bleed preview stage for /components and AuthShowcase cards. Renders
 * pixel-accurate 2x WebP captures taken directly from each live /runtime/[slug]
 * page so card thumbnails stay 100% faithful to the actual component inside,
 * with fallback to vector stage art for uncaptured/custom slugs.
 */
import { GenericStagePreview } from '@marketplace/web-kit/catalog/stage/catalog-stage-pro-previews'
import {
  renderStageArt,
  resolveStageKind,
  type StageKind,
} from '@marketplace/web-kit/catalog/stage/stage-art'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { GENERATED_REGISTRY_SLUGS } from '../../../features/craft/generated/registry-index'

export {
  isWave1Stage,
  resolveStageKind,
  type StageKind,
} from '@marketplace/web-kit/catalog/stage/stage-art'

const CAPTURED_SLUGS = new Set<string>(GENERATED_REGISTRY_SLUGS)

const FULL_BLEED_SLUGS = new Set<string>([
  'fluid-ink-ribbon',
  'still-pond-ripple',
  'mono-color-curtain',
  'image-accordion',
  'glass-bubble',
  'stone-skip',
  'sand-earth-globe',
])

function CapturedStageImage({
  slug,
  inset,
  onError,
}: {
  slug: string
  inset: 'overlay' | 'flush'
  onError: () => void
}) {
  const fullBleed = FULL_BLEED_SLUGS.has(slug)
  if (fullBleed) {
    return (
      <div className="absolute inset-0 overflow-hidden bg-zinc-950 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
        <Image
          src={`/previews/${slug}.webp`}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={onError}
          className="object-cover object-center"
        />
      </div>
    )
  }

  return (
    <div
      className={`absolute inset-x-0 top-0 overflow-hidden bg-[#09090b] transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
        inset === 'overlay' ? 'bottom-[92px] p-3.5 pt-11 pb-2' : 'bottom-0 p-4'
      }`}
    >
      <div className="relative h-full w-full">
        <Image
          src={`/previews/${slug}.webp`}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={onError}
          className="rounded-xl object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
        />
      </div>
    </div>
  )
}

export function CatalogStage({
  item,
  inset = 'overlay',
  lazy = true,
}: {
  item: CatalogItem
  inset?: 'overlay' | 'flush'
  lazy?: boolean
  animate?: boolean
}) {
  const scopeRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(!lazy)
  const [imgFailed, setImgFailed] = useState(false)
  const kind: StageKind = resolveStageKind(item.slug)
  const useCapture = !imgFailed && CAPTURED_SLUGS.has(item.slug)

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
        useCapture ? (
          <CapturedStageImage slug={item.slug} inset={inset} onError={() => setImgFailed(true)} />
        ) : (
          <div className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
            {kind === 'generic' ? <GenericStagePreview item={item} /> : renderStageArt(kind, inset)}
          </div>
        )
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(124,58,237,0.12),transparent_70%)]" />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-black/60 to-transparent" />
    </div>
  )
}

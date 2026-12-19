'use client'

/**
 * 3D Spatial Kinetic Arc Showcase for Home "Top components". Arranges 7 curated
 * components on a live 3D curved perspective stage with GSAP-driven damped spring
 * physics, pointer grab + velocity flick, magnetic Gaussian dock, and instant Studio.
 */
import Link from 'next/link'
import {
  type KeyboardEvent,
  lazy,
  type ReactNode,
  Suspense,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ApiMode, CatalogItem } from '../../../../features/catalog/catalog-source'
import { getDemoManifest } from '../../../../features/demo/demo-source'
import { useMessages } from '../../../../i18n/client'
import { FeaturedDock } from './featured-dock'
import { FeaturedStageCard } from './featured-stage-card'
import { useFeaturedArc } from './use-featured-arc'

const DemoBench = lazy(() =>
  import('../../../catalog/demo/demo-bench').then((mod) => ({ default: mod.DemoBench })),
)

const SHOWCASE_LIMIT = 7

export function FeaturedShowcase({
  heading,
  items,
  sourceMode,
}: {
  heading: ReactNode
  items: readonly CatalogItem[]
  sourceMode: ApiMode
}) {
  const m = useMessages()
  const showcaseItems = useMemo(() => items.slice(0, SHOWCASE_LIMIT), [items])
  const demos = useMemo(
    () => showcaseItems.map((item) => getDemoManifest(item.slug)),
    [showcaseItems],
  )
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)
  const {
    activeIndex,
    sectionRef,
    stageRef,
    cardRefs,
    interactRef,
    swallowClickRef,
    orbitTo,
    step,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  } = useFeaturedArc(showcaseItems.length, open)

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      step(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      step(-1)
    }
  }

  const activeItem = showcaseItems[activeIndex]
  const activeDemo = demos[activeIndex] ?? null
  if (!activeItem) return null

  return (
    <section
      ref={sectionRef}
      aria-label={m.home.featuredTitle}
      onKeyDown={onKeyDown}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') interactRef.current.hovered = true
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') interactRef.current.hovered = false
      }}
      onFocus={() => {
        interactRef.current.focused = true
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) interactRef.current.focused = false
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-primary">
            {m.home.featuredEyebrow}
          </span>
          {heading}
        </div>
        <Link
          href="/components"
          className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          {m.home.featuredBrowseAll}
        </Link>
      </div>

      <div
        ref={stageRef}
        data-arc-stage=""
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative h-[396px] w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-[32px] border border-border bg-muted/35 [perspective:1450px] [transform-style:preserve-3d] active:cursor-grabbing sm:h-[472px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-[radial-gradient(55%_85%_at_50%_100%,color-mix(in_srgb,var(--color-violet-500)_24%,transparent),transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(color-mix(in_srgb,var(--color-foreground)_8%,transparent)_1px,transparent_1.2px)] bg-size-[28px_28px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_55%,black,transparent_78%)]"
        />

        {showcaseItems.map((item, idx) => (
          <FeaturedStageCard
            key={item.id}
            item={item}
            demo={demos[idx] ?? null}
            isCenter={idx === activeIndex}
            cardRef={(el) => {
              cardRefs.current[idx] = el
            }}
            openerRef={openerRef}
            onSelectOrOpen={() => {
              if (swallowClickRef.current) return
              if (idx === activeIndex) setOpen(true)
              else orbitTo(idx)
            }}
          />
        ))}
      </div>

      <FeaturedDock
        items={showcaseItems}
        demos={demos}
        activeIndex={activeIndex}
        onSelect={orbitTo}
        onStep={step}
      />

      {open ? (
        <Suspense fallback={null}>
          <DemoBench
            demo={activeDemo}
            item={activeItem}
            sourceMode={sourceMode}
            originRef={openerRef}
            onClose={() => {
              setOpen(false)
              requestAnimationFrame(() => openerRef.current?.focus())
            }}
          />
        </Suspense>
      ) : null}
    </section>
  )
}

'use client'

/**
 * Tactile Discord-style far-left Server Rail: signature Luva 3-step brand mark,
 * specular component medallions with GSAP spring-in on join, smooth squircle
 * morph, and `+` Explore trigger.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { useEffect, useRef } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { LuvaBrandMark, PlusIcon } from '../hub/community-icons'
import { animateServerJoin } from './community-motion'

const CATEGORY_TONES: Record<CatalogCategory, { idle: string; active: string }> = {
  animation: {
    idle: 'bg-violet-500/16 text-foreground border-violet-500/30',
    active: 'bg-violet-600 text-white border-violet-400/50',
  },
  'react-component': {
    idle: 'bg-sky-500/16 text-foreground border-sky-500/30',
    active: 'bg-sky-600 text-white border-sky-400/50',
  },
  tool: {
    idle: 'bg-emerald-500/16 text-foreground border-emerald-500/30',
    active: 'bg-emerald-600 text-white border-emerald-400/50',
  },
}

function monogramOf(name: string): string {
  const words = name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
  if (words.length >= 2) return `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}`.toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export function ComponentServerRail({
  items,
  joinedSlugs,
  activeServerSlug,
  exploreActive,
  onSelectHome,
  onSelectComponent,
  onOpenExplore,
}: {
  items: readonly CatalogItem[]
  joinedSlugs: readonly string[]
  activeServerSlug: string | null
  exploreActive: boolean
  onSelectHome: () => void
  onSelectComponent: (slug: string) => void
  onOpenExplore: () => void
}) {
  const m = useMessages()
  const hub = m.community.hub
  const railRef = useRef<HTMLElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const prevSlugsRef = useRef<readonly string[]>(joinedSlugs)

  useGsapScope(railRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  useEffect(() => {
    const prev = prevSlugsRef.current
    prevSlugsRef.current = joinedSlugs
    animateServerJoin(
      gsapRef.current,
      railRef.current,
      joinedSlugs.filter((s) => !prev.includes(s)),
    )
  }, [joinedSlugs])

  const visibleSlugs =
    activeServerSlug && !joinedSlugs.includes(activeServerSlug)
      ? [...joinedSlugs, activeServerSlug]
      : joinedSlugs
  const visibleItems = visibleSlugs
    .map((slug) => items.find((item) => item.slug === slug))
    .filter((item): item is CatalogItem => Boolean(item))
  const homeActive = activeServerSlug === null && !exploreActive

  return (
    <nav
      ref={railRef}
      aria-label={hub.serverRailLabel}
      className="flex h-full w-[70px] shrink-0 flex-col items-center gap-2.5 overflow-y-auto border-r border-border/75 bg-muted/55 py-3.5"
    >
      <div className="group relative flex w-full items-center justify-center">
        <span
          aria-hidden="true"
          className={`absolute left-0 w-[3.5px] rounded-r-full bg-primary transition-[height,opacity] duration-200 ${
            homeActive ? 'h-8 opacity-100' : 'h-0 opacity-0 group-hover:h-4 group-hover:opacity-70'
          }`}
        />
        <button
          type="button"
          onClick={onSelectHome}
          aria-label={hub.homeServerTitle}
          aria-current={homeActive ? 'page' : undefined}
          title={hub.homeServerTitle}
          className={`grid size-11 cursor-pointer place-items-center border transition-[border-radius,background-color,color,transform,box-shadow] duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            homeActive
              ? 'rounded-[15px] border-primary/60 bg-primary text-primary-foreground shadow-[0_8px_20px_-8px_color-mix(in_srgb,var(--color-primary)_75%,transparent),inset_0_1px_0_rgba(255,255,255,0.28)]'
              : 'rounded-[22px] border-border/80 bg-card text-foreground shadow-xs hover:rounded-[15px] hover:border-primary/50 hover:bg-primary hover:text-primary-foreground'
          }`}
        >
          <LuvaBrandMark className="transition-transform duration-200 group-hover:scale-110" />
        </button>
      </div>

      <span aria-hidden="true" className="h-px w-8 rounded-full bg-border/85" />

      <div className="flex w-full flex-col items-center gap-2.5">
        {visibleItems.map((entry) => {
          const active = activeServerSlug === entry.slug && !exploreActive
          const tone = CATEGORY_TONES[entry.category]
          const isPreview = !joinedSlugs.includes(entry.slug)
          return (
            <div
              key={entry.slug}
              data-server-slug={entry.slug}
              className="group relative flex w-full items-center justify-center"
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 w-[3.5px] rounded-r-full bg-primary transition-[height,opacity] duration-200 ${
                  active
                    ? 'h-8 opacity-100'
                    : 'h-0 opacity-0 group-hover:h-4 group-hover:opacity-70'
                }`}
              />
              <button
                type="button"
                aria-label={entry.name}
                aria-current={active ? 'page' : undefined}
                title={`${entry.name} (${m.catalog.categories[entry.category]})`}
                onClick={() => onSelectComponent(entry.slug)}
                className={`relative grid size-11 cursor-pointer place-items-center border font-mono text-xs font-semibold tracking-tight transition-[border-radius,background-color,color,transform,box-shadow] duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? `rounded-[15px] shadow-[0_8px_18px_-8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] ${tone.active}`
                    : `rounded-[22px] hover:rounded-[15px] ${tone.idle}`
                } ${isPreview ? 'border-dashed' : ''}`}
              >
                <span>{monogramOf(entry.name)}</span>
                {entry.accessTier === 'pro' ? (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-violet-500"
                  />
                ) : null}
              </button>
            </div>
          )
        })}

        <div className="group relative flex w-full items-center justify-center">
          <span
            aria-hidden="true"
            className={`absolute left-0 w-[3.5px] rounded-r-full bg-primary transition-[height,opacity] duration-200 ${
              exploreActive
                ? 'h-8 opacity-100'
                : 'h-0 opacity-0 group-hover:h-4 group-hover:opacity-70'
            }`}
          />
          <button
            type="button"
            onClick={onOpenExplore}
            aria-label={hub.exploreGroups}
            aria-current={exploreActive ? 'page' : undefined}
            title={hub.exploreGroups}
            className={`grid size-11 cursor-pointer place-items-center border transition-[border-radius,background-color,color,transform] duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              exploreActive
                ? 'rounded-[15px] border-primary/60 bg-primary text-primary-foreground shadow-sm'
                : 'rounded-[22px] border-dashed border-border bg-card text-emerald-600 hover:rounded-[15px] hover:border-emerald-500 hover:bg-emerald-600 hover:text-white'
            }`}
          >
            <PlusIcon size={18} />
          </button>
        </div>
      </div>
    </nav>
  )
}

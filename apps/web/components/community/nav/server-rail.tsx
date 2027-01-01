'use client'

/** The narrow column on the far left: home and one tile per kind of component. Three
 *  tiles hold every group, so joining more of them never makes it longer. */
import type { CatalogCategory } from '@marketplace/shared'
import { CATEGORIES_IN_ORDER } from '@marketplace/web-kit/catalog/labels'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { type ReactNode, useEffect, useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { KindIcon, LuvaMark } from '../hub/community-icons'
import { animateTilePop } from '../server/community-motion'

function Tile({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <div className="group relative flex w-full justify-center">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r-full bg-foreground transition-[height] duration-200 ${
          active ? 'h-8' : 'h-0 group-hover:h-4'
        }`}
      />
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        aria-current={active ? 'true' : undefined}
        className={`grid size-11 cursor-pointer place-items-center transition-[border-radius,background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          active
            ? 'rounded-[14px] bg-primary text-primary-foreground'
            : 'rounded-[22px] bg-muted text-foreground hover:rounded-[14px] hover:bg-primary hover:text-primary-foreground'
        }`}
      >
        {children}
      </button>
    </div>
  )
}

export function ServerRail({
  kind,
  joinedCounts,
  onHome,
  onKind,
}: {
  /** The open kind, or null at home. */
  kind: CatalogCategory | null
  joinedCounts: Readonly<Record<CatalogCategory, number>>
  onHome: () => void
  onKind: (kind: CatalogCategory) => void
}) {
  const m = useMessages()
  const railRef = useRef<HTMLDivElement>(null)
  const seen = useRef(joinedCounts)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  useGsapScope(railRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  /* a tile pops when a group joins it, which shows where the group went */
  useEffect(() => {
    const before = seen.current
    seen.current = joinedCounts
    for (const key of CATEGORIES_IN_ORDER) {
      if (joinedCounts[key] > before[key]) {
        animateTilePop(
          gsapRef.current,
          railRef.current?.querySelector(`[data-kind="${key}"] button`),
        )
      }
    }
  }, [joinedCounts])

  return (
    <div
      ref={railRef}
      className="flex h-full w-[68px] shrink-0 flex-col items-center gap-2 overflow-y-auto border-r border-border py-4"
    >
      <Tile label={m.community.hub.navLabel} active={kind === null} onClick={onHome}>
        <LuvaMark />
      </Tile>
      <span aria-hidden="true" className="my-1 h-px w-8 shrink-0 bg-border" />
      {CATEGORIES_IN_ORDER.map((key) => (
        <div key={key} data-kind={key} className="w-full">
          <Tile label={m.catalog.categories[key]} active={kind === key} onClick={() => onKind(key)}>
            <KindIcon kind={key} />
          </Tile>
        </div>
      ))}
    </div>
  )
}

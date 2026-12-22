'use client'

/**
 * Spring-sliding Topic Tag Dock inside the Forum channel, powered by Luva UI's
 * GSAP `useTabDockMotion` (elastic pill glide + sheen sweep + hover highlight).
 */
import { useRef } from 'react'
import type { ForumCategorySlug, ForumSort } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { useTabDockMotion } from '../../catalog/gallery/use-tab-dock-motion'

const SORTS: readonly ForumSort[] = ['active', 'newest', 'top']

export function ForumSortDock({
  sort,
  onSort,
}: {
  sort: ForumSort
  onSort: (s: ForumSort) => void
}) {
  const m = useMessages().community
  const dockRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const hoverRef = useRef<HTMLSpanElement>(null)
  const motion = useTabDockMotion(dockRef, pillRef, hoverRef, sort, 'data-sort')

  return (
    <fieldset>
      <legend className="sr-only">{m.sortLabel}</legend>
      <div
        ref={dockRef}
        onPointerLeave={motion.onDockLeave}
        className="relative inline-flex items-center gap-0.5 rounded-xl border border-border/80 bg-card p-1 text-xs"
      >
        <span
          ref={hoverRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded-lg bg-muted/85 opacity-0 will-change-transform"
        />
        <span
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 overflow-hidden rounded-lg bg-primary/16 opacity-0 will-change-transform"
        />
        {SORTS.map((item) => (
          <button
            key={item}
            type="button"
            data-sort={item}
            aria-pressed={sort === item}
            onPointerEnter={motion.onItemEnter}
            onClick={() => onSort(item)}
            className={`relative z-10 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 font-medium transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              sort === item ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {m.sorts[item]}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

const FORUM_TAGS: readonly (ForumCategorySlug | 'all')[] = [
  'all',
  'help',
  'showcase',
  'ideas',
  'feedback',
]

export function ForumTagBar({
  category,
  onCategory,
}: {
  category: ForumCategorySlug | 'all'
  onCategory: (c: ForumCategorySlug | 'all') => void
}) {
  const m = useMessages().community
  const dockRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const hoverRef = useRef<HTMLSpanElement>(null)
  const motion = useTabDockMotion(dockRef, pillRef, hoverRef, category, 'data-forum-tag')

  if (category === 'announcements') return null

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{m.hub.tagFilterLabel}</legend>
      <div
        ref={dockRef}
        onPointerLeave={motion.onDockLeave}
        className="relative inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-border/80 bg-card/85 p-1 shadow-xs"
      >
        <span
          ref={hoverRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded-xl bg-muted/85 opacity-0 will-change-transform"
        />
        <span
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 overflow-hidden rounded-xl bg-primary opacity-0 shadow-xs will-change-transform"
        >
          <span
            data-pill-sheen=""
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-20 bg-linear-to-r from-transparent via-white/35 to-transparent opacity-0"
          />
        </span>
        {FORUM_TAGS.map((tag) => {
          const active = category === tag
          const label = tag === 'all' ? m.allCategories : m.categories[tag]
          return (
            <button
              key={tag}
              type="button"
              data-forum-tag={tag}
              aria-pressed={active}
              onPointerEnter={motion.onItemEnter}
              onClick={() => onCategory(tag)}
              className={`relative z-10 cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-[color,transform] duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

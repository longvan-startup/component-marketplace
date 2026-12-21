'use client'

/**
 * Interactive Community Forum feed client. Hydrates from localStorage mock store
 * so newly created threads, replies, and upvotes reflect immediately.
 */
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type CommunityState,
  createInitialCommunityState,
  filterThreads,
  loadCommunityState,
  saveCommunityState,
  toggleThreadUpvote,
} from '../../../features/community/community-store'
import type { ForumCategorySlug, ForumSort } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { buttonClasses } from '../../ui/button'
import { CommunityHeader } from './community-header'
import { ForumFilters } from './forum-filters'
import { ThreadRow } from './thread-row'

export function ForumFeedClient({
  initialCategory = 'all',
  initialComponent = '',
  initialQuery = '',
}: {
  initialCategory?: ForumCategorySlug | 'all'
  initialComponent?: string
  initialQuery?: string
}) {
  const m = useMessages().community
  const [state, setState] = useState<CommunityState>(() => createInitialCommunityState())
  const [category, setCategory] = useState<ForumCategorySlug | 'all'>(initialCategory)
  const [componentSlug, setComponentSlug] = useState(initialComponent)
  const [query, setQuery] = useState(initialQuery)
  const [sort, setSort] = useState<ForumSort>('active')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setState(loadCommunityState())
  }, [])

  const visible = useMemo(
    () =>
      filterThreads(state.threads, {
        category,
        componentSlug: componentSlug || undefined,
        q: query,
        sort,
      }),
    [state.threads, category, componentSlug, query, sort],
  )

  useGsapScope(listRef, ({ gsap, qa }) => {
    const rows = qa('[data-thread-row]')
    if (!rows.length) return
    gsap.fromTo(
      rows,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'transform',
      },
    )
  })

  const onToggleUpvote = (id: string) => {
    setState((prev) => {
      const next = toggleThreadUpvote(prev, id)
      saveCommunityState(next)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <CommunityHeader mode="forum" eyebrow={m.eyebrow} title={m.title} subtitle={m.subtitle} />

      <ForumFilters
        category={category}
        sort={sort}
        query={query}
        componentSlug={componentSlug}
        onCategory={setCategory}
        onSort={setSort}
        onQuery={setQuery}
        onClearComponent={() => setComponentSlug('')}
      />

      <div ref={listRef}>
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
            <p className="text-base font-semibold text-foreground">{m.emptyTitle}</p>
            <p className="max-w-md text-sm text-muted-foreground">{m.emptyBody}</p>
            <Link
              href={
                componentSlug
                  ? `/community/new?component=${encodeURIComponent(componentSlug)}`
                  : '/community/new'
              }
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              {m.newThread}
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border/80 border-y border-border/80">
            {visible.map((thread) => (
              <ThreadRow
                key={thread.id}
                thread={thread}
                upvoted={state.upvotedIds.includes(thread.id)}
                onToggleUpvote={onToggleUpvote}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

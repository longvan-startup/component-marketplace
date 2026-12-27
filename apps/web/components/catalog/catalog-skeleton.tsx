'use client'

import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useMessages } from '../../i18n/client'

/* Placeholders shown while /components streams its data, matching the Studio
   Header, Filter Dock, and 3-column VIP gallery card proportions. */
const CARD_IDS = ['card-a', 'card-b', 'card-c', 'card-d', 'card-e', 'card-f'] as const

const Bar = Skeleton

export function CatalogListSkeleton() {
  const { loadingList } = useMessages().catalog
  return (
    <section
      aria-busy="true"
      className="relative left-1/2 flex w-[min(1440px,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-7 pb-6 sm:w-[min(1440px,calc(100vw-4rem))]"
    >
      <span className="sr-only" role="status">
        {loadingList}
      </span>

      <div className="flex flex-col gap-2.5 pt-1">
        <div className="flex items-center gap-3.5">
          <Bar className="h-9 w-44" />
          <Bar className="h-5 w-28" />
        </div>
        <Bar className="h-4 w-72 max-w-full" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Bar className="h-11 w-20 rounded-xl" />
          <Bar className="h-11 w-28 rounded-xl" />
          <Bar className="h-11 w-36 rounded-xl" />
          <Bar className="h-11 w-20 rounded-xl" />
        </div>
        <Bar className="h-11 w-48 rounded-2xl" />
      </div>

      <ul className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {CARD_IDS.map((id) => (
          <li
            key={id}
            className="min-w-0 overflow-hidden rounded-[24px] border border-border bg-card"
          >
            <Bar className="h-[340px] w-full rounded-none" />
          </li>
        ))}
      </ul>
    </section>
  )
}

'use client'

/** How many cards the catalog shows at a time: always whole rows of its grid. */
import { useSyncExternalStore } from 'react'

/** Widest first, matching the grid classes `2xl:grid-cols-4 lg:grid-cols-3 sm:grid-cols-2`. */
const LAYOUTS = [
  { media: '(min-width: 96rem)', columns: 4, batch: 8 },
  { media: '(min-width: 64rem)', columns: 3, batch: 9 },
  { media: '(min-width: 40rem)', columns: 2, batch: 8 },
] as const
const PHONE = { columns: 1, batch: 4 } as const

export type CatalogBatch = { columns: number; batch: number }

export function catalogBatchFor(matches: (media: string) => boolean): CatalogBatch {
  return LAYOUTS.find(({ media }) => matches(media)) ?? PHONE
}

/** Cards to show after `extra` more were asked for, ending on a full row. */
export function fullRowLimit(initial: number, extra: number, columns: number): number {
  return extra === 0 ? initial : Math.ceil((initial + extra) / columns) * columns
}

function subscribe(onChange: () => void) {
  const queries = LAYOUTS.map(({ media }) => window.matchMedia(media))
  for (const query of queries) query.addEventListener('change', onChange)
  return () => {
    for (const query of queries) query.removeEventListener('change', onChange)
  }
}

export function useCatalogBatch(): CatalogBatch {
  return useSyncExternalStore<CatalogBatch>(
    subscribe,
    () => catalogBatchFor((media) => window.matchMedia(media).matches),
    () => LAYOUTS[0],
  )
}

/* Which components the auth showcase shows on this visit: a fresh random draw
   from the catalog each time the page is opened. */

/* Shuffles a copy of `pool` and takes `count` of them. When the catalog has
   fewer components than that, the shuffled list repeats, and each copy gets its
   own key. `rand` returns a number from 0 to 1. */
export function pickShowcase<T extends { id: string }>(
  pool: readonly T[],
  count: number,
  rand: () => number,
): (T & { key: string })[] {
  if (pool.length === 0) return []
  const order = [...pool]
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    const swap = order[i] as T
    order[i] = order[j] as T
    order[j] = swap
  }
  return Array.from({ length: count }, (_, index) => {
    const item = order[index % order.length] as T
    return { ...item, key: `${item.id}-${index}` }
  })
}

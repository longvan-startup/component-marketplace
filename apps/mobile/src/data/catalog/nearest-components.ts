/**
 * Ranks catalog components against the last part of an address nobody serves, so
 * the 404 page can offer "did you mean". A mistyped name (`/stone-skp`) is close by
 * edit distance; a loose phrase (`/bars-chart`) shares words. Ported from the web.
 */
import { normalizeSearchText, tokenizeWords } from './catalog-search'

interface NamedComponent {
  slug: string
  name: string
}

const MIN_SCORE = 0.5

/** Edit distance between two short strings (insert, delete, replace). */
export function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min(
        (previous[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + cost,
      )
    }
    previous = current
  }
  return previous[b.length] ?? 0
}

function lostWords(path: string): string[] {
  const last = path.split('/').filter(Boolean).at(-1) ?? ''
  try {
    return tokenizeWords(decodeURIComponent(last))
  } catch {
    return tokenizeWords(last)
  }
}

/** 0 to 1: how close `words` are to one component, by spelling and shared words. */
export function matchScore(words: readonly string[], item: NamedComponent): number {
  if (words.length === 0) return 0
  const typed = words.join('')
  const slug = normalizeSearchText(item.slug).replaceAll('-', '')
  const spelling = 1 - editDistance(typed, slug) / Math.max(typed.length, slug.length)
  const own = [...tokenizeWords(item.slug), ...tokenizeWords(item.name)]
  const shared = words.filter(
    (word) => word.length > 2 && own.some((part) => part.startsWith(word)),
  ).length
  return Math.max(spelling, shared / words.length)
}

/** Up to `limit` components close to `path`, best first. Empty when nothing is close. */
export function nearestComponents<T extends NamedComponent>(
  path: string,
  items: readonly T[],
  limit = 3,
): T[] {
  const words = lostWords(path)
  return items
    .map((item) => ({ item, score: matchScore(words, item) }))
    .filter((entry) => entry.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item)
}

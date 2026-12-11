/**
 * Keyword and first-letter catalog search with accent-insensitive matching.
 * Supports single starting letters (e.g. "g" -> Glass Bubble), multi-word
 * initials ("gb" -> Glass Bubble, "ia" -> Image Accordion), word prefixes,
 * and full keyword queries across names, tags, categories, and summaries.
 */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'

export type CategoryLabelMap = Partial<Record<CatalogCategory, string>>

export interface SearchMatch {
  item: CatalogComponent
  score: number
}

/** Lowercase and fold Latin/Vietnamese diacritics for reliable text matching. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll('\u0111', 'd')
    .replaceAll('\u0110', 'd')
    .toLowerCase()
    .trim()
}

/** Split text into normalized alphanumeric words. */
export function tokenizeWords(value: string): string[] {
  return normalizeSearchText(value)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/** First character of each word in order (e.g. "Glass Bubble" -> "gb"). */
export function extractInitials(value: string): string {
  return tokenizeWords(value)
    .map((word) => word[0] ?? '')
    .join('')
}

function matchesInitialSubsequence(words: readonly string[], query: string): boolean {
  let cursor = 0
  for (const word of words) {
    if (word[0] === query[cursor]) {
      cursor += 1
      if (cursor === query.length) return true
    }
  }
  return false
}

function scoreSingleChar(
  item: CatalogComponent,
  q: string,
  categoryLabels?: CategoryLabelMap,
): number {
  const nameNorm = normalizeSearchText(item.name)
  const slugNorm = normalizeSearchText(item.slug)
  if (nameNorm.startsWith(q) || slugNorm.startsWith(q)) return 105

  const words = tokenizeWords(item.name)
  if (words.some((word) => word.startsWith(q))) return 90

  const tagStarts = item.tags.some((tag) => normalizeSearchText(tag).startsWith(q))
  if (tagStarts) return 60

  const catLabel = categoryLabels?.[item.category] ?? item.category
  if (normalizeSearchText(catLabel).startsWith(q) || item.category.startsWith(q)) return 50
  return 0
}

function scoreMultiChar(
  item: CatalogComponent,
  q: string,
  tokens: readonly string[],
  categoryLabels?: CategoryLabelMap,
): number {
  const nameNorm = normalizeSearchText(item.name)
  const slugNorm = normalizeSearchText(item.slug)
  const words = tokenizeWords(item.name)
  const initials = extractInitials(item.name)
  const catLabel = normalizeSearchText(categoryLabels?.[item.category] ?? item.category)
  const tagsNorm = item.tags.map(normalizeSearchText)
  const summaryNorm = normalizeSearchText(item.summary)
  const descNorm = normalizeSearchText(item.description)
  const authorNorm = normalizeSearchText(item.author)

  if (nameNorm === q || slugNorm === q) return 120
  if (nameNorm.startsWith(q) || slugNorm.startsWith(q)) return 105
  if (words.some((word) => word.startsWith(q))) return 90
  if (initials.startsWith(q)) return 86
  if (initials.includes(q) || matchesInitialSubsequence(words, q)) return 78
  if (nameNorm.includes(q) || slugNorm.includes(q)) return 68
  if (tagsNorm.some((tag) => tag.startsWith(q))) return 60
  if (tagsNorm.some((tag) => tag.includes(q))) return 48
  if (catLabel.includes(q) || item.category.includes(q)) return 44
  if (summaryNorm.includes(q) || descNorm.includes(q)) return 32
  if (authorNorm.includes(q)) return 24

  if (tokens.length > 1) {
    const haystack = `${nameNorm} ${slugNorm} ${tagsNorm.join(' ')} ${catLabel} ${item.category} ${summaryNorm} ${descNorm} ${authorNorm}`
    const allHit = tokens.every(
      (token) => haystack.includes(token) || (token.length >= 2 && initials.startsWith(token)),
    )
    if (allHit) return 28
  }
  return 0
}

/**
 * Score a single catalog item against a search string.
 * Returns 0 when the item does not match.
 */
export function scoreCatalogItem(
  item: CatalogComponent,
  query: string,
  categoryLabels?: CategoryLabelMap,
): number {
  const q = normalizeSearchText(query)
  if (!q) return 1
  if (q.length === 1) return scoreSingleChar(item, q, categoryLabels)
  const tokens = tokenizeWords(query)
  if (tokens.length === 0) return 0
  return scoreMultiChar(item, q, tokens, categoryLabels)
}

/**
 * Filter and rank catalog items by relevance for a keyword or first-letter query.
 * Empty queries return the input items in their original order.
 */
export function searchCatalogItems<T extends CatalogComponent>(
  items: readonly T[],
  query: string,
  categoryLabels?: CategoryLabelMap,
): T[] {
  const trimmed = query.trim()
  if (!trimmed) return [...items]

  const ranked: Array<{ item: T; score: number; index: number }> = []
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index]
    if (!item) continue
    const score = scoreCatalogItem(item, trimmed, categoryLabels)
    if (score > 0) ranked.push({ item, score, index })
  }

  ranked.sort((a, b) => b.score - a.score || a.index - b.index)
  return ranked.map((entry) => entry.item)
}

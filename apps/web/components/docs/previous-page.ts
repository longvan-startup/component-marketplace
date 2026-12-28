import { stripLocale } from '@marketplace/web-kit/i18n/config'

export interface HistoryEntry {
  key: string
  url: string | null
}

/**
 * Finds the last visited entry that is another page. Jumps between anchors of
 * the same page and a change of language are steps in history but not pages.
 * @param entries This site's history entries, oldest first.
 * @param index Position of the current entry.
 * @returns The key of that entry, or null when the visit started on this page.
 */
export function previousPageKey(entries: readonly HistoryEntry[], index: number): string | null {
  const pathOf = (entry?: HistoryEntry) =>
    entry?.url ? stripLocale(new URL(entry.url).pathname) : null
  const here = pathOf(entries[index])
  for (let at = index - 1; at >= 0; at -= 1) {
    const entry = entries[at]
    const path = pathOf(entry)
    if (entry && path !== null && path !== here) return entry.key
  }
  return null
}

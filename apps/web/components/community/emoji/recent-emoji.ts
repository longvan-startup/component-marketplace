/** The emoji this browser used last, newest first. */
const KEY = 'luva-recent-emoji'
const KEPT = 18

export function readRecentEmoji(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function addRecentEmoji(recent: readonly string[], char: string): string[] {
  return [char, ...recent.filter((item) => item !== char)].slice(0, KEPT)
}

export function saveRecentEmoji(recent: readonly string[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(recent))
  } catch {}
}

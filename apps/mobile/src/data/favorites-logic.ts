const MAX_SAVED = 64

export function parseSavedSlugs(raw: string | null): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const unique = new Set<string>()
    for (const item of parsed) {
      if (typeof item === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item)) {
        unique.add(item)
        if (unique.size >= MAX_SAVED) break
      }
    }
    return [...unique]
  } catch {
    return []
  }
}

export function toggleSavedSlug(current: readonly string[], slug: string): string[] {
  if (current.includes(slug)) {
    return current.filter((item) => item !== slug)
  }
  return [slug, ...current].slice(0, MAX_SAVED)
}

export function serializeSavedSlugs(slugs: readonly string[]): string {
  return JSON.stringify(slugs.slice(0, MAX_SAVED))
}

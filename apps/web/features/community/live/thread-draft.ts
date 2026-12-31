/** Keeps an unsent thread in this tab while its writer goes to sign in. */
import { FORUM_CATEGORIES, type ForumCategorySlug } from '../community-types'

const KEY = 'luva-thread-draft'

export interface ThreadDraft {
  category: ForumCategorySlug
  componentSlug: string
  title: string
  body: string
  tagsRaw: string
}

function isDraft(value: unknown): value is ThreadDraft {
  if (!value || typeof value !== 'object') return false
  const draft = value as Record<string, unknown>
  return (
    FORUM_CATEGORIES.some((category) => category.slug === draft.category) &&
    [draft.componentSlug, draft.title, draft.body, draft.tagsRaw].every(
      (field) => typeof field === 'string',
    )
  )
}

export function readThreadDraft(): ThreadDraft | null {
  try {
    const draft: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    return isDraft(draft) ? draft : null
  } catch {
    return null
  }
}

export function saveThreadDraft(draft: ThreadDraft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    // Storage can be full or off. The text is still in the form.
  }
}

export function clearThreadDraft(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {}
}

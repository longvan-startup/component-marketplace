/**
 * A list of component slugs that lives in localStorage for guests and on the
 * account once someone signs in (issue #439 §3). Favorites and joined groups
 * share it.
 *
 * - Sign-in adds the guest list to the account; it never replaces either one.
 * - The account list stays in memory, so signing out leaves nothing behind.
 * - A failed save undoes only its own slug.
 */
import { ApiClientError } from '@marketplace/web-kit/lib/api-client'

export interface SyncedSlugsOptions {
  storageKey: string
  /** Puts a new slug first instead of last. */
  newestFirst?: boolean
  fetchSlugs: () => Promise<readonly string[]>
  saveSlug: (slug: string, on: boolean) => Promise<unknown>
}

interface Account {
  userId: string
  /** What the page shows; `null` until the account list has loaded. */
  slugs: readonly string[] | null
  /** What the server is known to hold. */
  saved: Set<string>
  saving: Set<string>
  loading: boolean
}

const EMPTY: readonly string[] = []

function parseSlugs(raw: string | null): readonly string[] {
  if (!raw) return EMPTY
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return EMPTY
    return [...new Set(parsed.filter((s): s is string => typeof s === 'string' && s.length > 0))]
  } catch {
    return EMPTY
  }
}

export function createSyncedSlugs(options: SyncedSlugsOptions) {
  const { storageKey, newestFirst = false, fetchSlugs, saveSlug } = options
  const listeners = new Set<() => void>()
  let account: Account | null = null
  let guestRaw: string | null = null
  let guestSlugs = EMPTY

  const notify = () => {
    for (const listener of listeners) listener()
  }

  const withSlug = (slugs: readonly string[], slug: string, on: boolean): readonly string[] => {
    if (slugs.includes(slug) === on) return slugs
    if (!on) return slugs.filter((item) => item !== slug)
    return newestFirst ? [slug, ...slugs] : [...slugs, slug]
  }

  /** Same array until the stored text changes, as `useSyncExternalStore` needs. */
  function readGuest(): readonly string[] {
    if (typeof window === 'undefined') return EMPTY
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw !== guestRaw) {
        guestRaw = raw
        guestSlugs = parseSlugs(raw)
      }
      return guestSlugs
    } catch {
      return EMPTY
    }
  }

  function writeGuest(next: readonly string[]): void {
    if (typeof window === 'undefined' || next === readGuest()) return
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {}
  }

  const read = (): readonly string[] => account?.slugs ?? readGuest()

  function show(target: Account, slug: string, on: boolean): void {
    target.slugs = withSlug(target.slugs ?? EMPTY, slug, on)
    if (account === target) notify()
  }

  /** Saves one slug, one request at a time, until the server matches the page. */
  async function push(target: Account, slug: string): Promise<boolean> {
    if (target.saving.has(slug)) return true
    target.saving.add(slug)
    try {
      while (account === target) {
        const on = target.slugs?.includes(slug) ?? false
        if (on === target.saved.has(slug) && !readGuest().includes(slug)) break
        await saveSlug(slug, on)
        if (on) target.saved.add(slug)
        else target.saved.delete(slug)
        writeGuest(withSlug(readGuest(), slug, false))
      }
      return true
    } catch (error) {
      const gone = error instanceof ApiClientError && error.status === 404
      if (gone) {
        target.saved.delete(slug)
        writeGuest(withSlug(readGuest(), slug, false))
      }
      // A guest slug that could not be added yet stays, and is tried again next time.
      show(target, slug, target.saved.has(slug) || readGuest().includes(slug))
      return gone
    } finally {
      target.saving.delete(slug)
    }
  }

  async function load(): Promise<void> {
    const target = account
    if (!target || target.slugs || target.loading) return
    target.loading = true
    try {
      const server = await fetchSlugs()
      if (account !== target) return
      target.saved = new Set(server)
      const extra = readGuest().filter((slug) => !target.saved.has(slug))
      target.slugs = newestFirst ? [...extra, ...server] : [...server, ...extra]
      writeGuest(extra)
      notify()
      for (const slug of newestFirst ? extra.toReversed() : extra) {
        if (account !== target || !(await push(target, slug))) break
      }
    } catch {
      // Still on the guest list; the next toggle or page tries again.
    } finally {
      target.loading = false
    }
  }

  return {
    read,
    /** Call with the signed-in user's id, or `null` for a guest. */
    setUser(userId: string | null): void {
      if (userId === (account?.userId ?? null)) return
      account = userId
        ? { userId, slugs: null, saved: new Set(), saving: new Set(), loading: false }
        : null
      notify()
      if (listeners.size > 0) void load()
    },
    /** Flips a slug and returns its new state. */
    toggle(slug: string): boolean {
      const on = !read().includes(slug)
      if (account?.slugs) {
        const target = account
        show(target, slug, on)
        void push(target, slug)
      } else {
        writeGuest(withSlug(readGuest(), slug, on))
        notify()
        void load()
      }
      return on
    },
    /** The account list is fetched only once a page shows it. */
    subscribe(listener: () => void): () => void {
      const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === storageKey) listener()
      }
      listeners.add(listener)
      window.addEventListener('storage', onStorage)
      void load()
      return () => {
        listeners.delete(listener)
        window.removeEventListener('storage', onStorage)
      }
    },
  }
}

/**
 * A list of component slugs: in localStorage for guests, on the account for a
 * signed-in user (issues #439 §3 and #499). Favorites and joined groups share it.
 *
 * - The two lists never mix. A shared browser must not put one person's picks on
 *   another person's account.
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
  /** What the page shows. */
  slugs: readonly string[]
  /** What the server is known to hold. */
  saved: Set<string>
  saving: Set<string>
  /** Changed since the last list request, so its answer may be older. */
  touched: Set<string>
  loading: boolean
  loaded: boolean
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
  /** Picked before the session was known; `null` once it is. */
  let early: Set<string> | null = new Set()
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

  /** Same array until the stored text changes. Empty on the server, which has no window. */
  function readGuest(): readonly string[] {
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

  function setGuest(slug: string, on: boolean): void {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(withSlug(readGuest(), slug, on)))
    } catch {}
  }

  const read = (): readonly string[] => account?.slugs ?? readGuest()

  function show(target: Account, slug: string, on: boolean): void {
    target.slugs = withSlug(target.slugs, slug, on)
    if (account === target) notify()
  }

  /** Saves one slug, one request at a time, until the server matches the page. */
  async function push(target: Account, slug: string): Promise<void> {
    target.touched.add(slug)
    if (target.saving.has(slug)) return
    target.saving.add(slug)
    try {
      while (account === target) {
        const on = target.slugs.includes(slug)
        if (on === target.saved.has(slug)) break
        await saveSlug(slug, on)
        if (on) target.saved.add(slug)
        else target.saved.delete(slug)
      }
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 404) target.saved.delete(slug)
      target.touched.delete(slug)
      show(target, slug, target.saved.has(slug))
    } finally {
      target.saving.delete(slug)
    }
  }

  async function load(): Promise<void> {
    const target = account
    if (!target || target.loaded || target.loading) return
    target.loading = true
    target.touched = new Set(target.saving)
    try {
      const server = await fetchSlugs()
      if (account !== target) return
      const saved = new Set(server)
      let slugs = server
      for (const slug of target.touched) {
        if (target.saved.has(slug)) saved.add(slug)
        else saved.delete(slug)
        slugs = withSlug(slugs, slug, target.slugs.includes(slug))
      }
      target.saved = saved
      target.slugs = slugs
      target.loaded = true
      notify()
    } catch {
      // The next toggle or page tries again.
    } finally {
      target.loading = false
    }
  }

  function addToAccount(target: Account, slug: string, on: boolean): void {
    show(target, slug, on)
    void push(target, slug)
  }

  return {
    read,
    /** Call with the signed-in user's id, or `null` for a guest. */
    setUser(userId: string | null): void {
      const picked = early
      early = null
      if (userId === (account?.userId ?? null)) return
      account = userId
        ? {
            userId,
            slugs: EMPTY,
            saved: new Set(),
            saving: new Set(),
            touched: new Set(),
            loading: false,
            loaded: false,
          }
        : null
      notify()
      if (listeners.size > 0) void load()
      if (!account || !picked) return
      // This user picked these while the page was still asking who they are.
      for (const slug of picked) {
        setGuest(slug, false)
        addToAccount(account, slug, true)
      }
    },
    /** Flips a slug and returns its new state. */
    toggle(slug: string): boolean {
      const on = !read().includes(slug)
      if (account) {
        addToAccount(account, slug, on)
        void load()
        return on
      }
      setGuest(slug, on)
      if (on) early?.add(slug)
      else early?.delete(slug)
      notify()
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

/**
 * A list of component slugs: on the phone for guests, on the account for a signed-in
 * user. Same rules as the web's `features/synced-slugs`:
 *
 * - The two lists never mix. A shared phone must not put one person's picks on
 *   another person's account.
 * - The account list stays in memory, so signing out leaves nothing behind.
 * - A failed save undoes only its own slug.
 */
import { ApiClientError, type ApiOptions } from '../http/api-client'

export interface SlugStorage {
  /** Resolves to an empty list when nothing can be read. */
  read: () => Promise<readonly string[]>
  write: (slugs: readonly string[]) => void
}

export interface SlugRemote {
  fetch: (api: ApiOptions) => Promise<readonly string[]>
  save: (api: ApiOptions, slug: string, on: boolean) => Promise<unknown>
}

interface Account {
  userId: string
  api: ApiOptions
  /** What the screen shows. */
  slugs: readonly string[]
  /** What the server is known to hold. */
  saved: Set<string>
  saving: Set<string>
  /** Changed since the last list request, so its answer may be older. */
  touched: Set<string>
  loading: boolean
}

const EMPTY: readonly string[] = []

export function createSyncedSlugs(options: {
  storage: SlugStorage
  remote: SlugRemote
  /** Puts a new slug first instead of last. */
  newestFirst?: boolean
}) {
  const { storage, remote, newestFirst = false } = options
  const listeners = new Set<() => void>()
  let account: Account | null = null
  /** Picked before the session was known; `null` once it is. */
  let early: Set<string> | null = new Set()
  let guest = EMPTY
  let opened = false
  let opening: Promise<void> | null = null

  const notify = () => {
    for (const listener of listeners) listener()
  }

  /** Reads the phone's list once. */
  function open(): Promise<void> {
    opening ??= storage.read().then((slugs) => {
      guest = slugs
      opened = true
      notify()
    })
    return opening
  }

  const withSlug = (slugs: readonly string[], slug: string, on: boolean): readonly string[] => {
    if (slugs.includes(slug) === on) return slugs
    if (!on) return slugs.filter((item) => item !== slug)
    return newestFirst ? [slug, ...slugs] : [...slugs, slug]
  }

  function setGuest(slug: string, on: boolean): void {
    guest = withSlug(guest, slug, on)
    storage.write(guest)
  }

  const read = (): readonly string[] => account?.slugs ?? guest

  function show(target: Account, slug: string, on: boolean): void {
    target.slugs = withSlug(target.slugs, slug, on)
    if (account === target) notify()
  }

  /** Saves one slug, one request at a time, until the server matches the screen. */
  async function push(target: Account, slug: string): Promise<void> {
    target.touched.add(slug)
    if (target.saving.has(slug)) return
    target.saving.add(slug)
    try {
      while (account === target) {
        const on = target.slugs.includes(slug)
        if (on === target.saved.has(slug)) break
        await remote.save(target.api, slug, on)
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

  /** Reads the account list, also again for changes made on another device. */
  async function load(): Promise<void> {
    const target = account
    if (!target || target.loading) return
    target.loading = true
    target.touched = new Set(target.saving)
    try {
      const server = await remote.fetch(target.api)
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
      notify()
    } catch {
      // Keeps what is on screen; the next return to the app tries again.
    } finally {
      target.loading = false
    }
  }

  function addToAccount(target: Account, slug: string, on: boolean): void {
    show(target, slug, on)
    void push(target, slug)
  }

  function toggle(slug: string): void {
    const on = !read().includes(slug)
    if (account) {
      addToAccount(account, slug, on)
      return
    }
    if (!opened) {
      void open().then(() => toggle(slug))
      return
    }
    setGuest(slug, on)
    if (on) early?.add(slug)
    else early?.delete(slug)
    notify()
  }

  return {
    read,
    toggle,
    refresh: load,
    /** Call with the signed-in user's id, or `null` for a guest. */
    setUser(userId: string | null, api: ApiOptions): void {
      const picked = early
      early = null
      if (userId === (account?.userId ?? null)) return
      account = userId
        ? {
            userId,
            api,
            slugs: EMPTY,
            saved: new Set(),
            saving: new Set(),
            touched: new Set(),
            loading: false,
          }
        : null
      notify()
      void load()
      if (!account || !picked) return
      // This user picked these while the app was still asking who they are.
      for (const slug of picked) {
        setGuest(slug, false)
        addToAccount(account, slug, true)
      }
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      void open()
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

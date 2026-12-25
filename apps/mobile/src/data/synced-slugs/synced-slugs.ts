/**
 * A list of component slugs that lives on the phone for guests and on the account
 * once someone signs in. Same rules as the web's `features/synced-slugs`:
 *
 * - Sign-in adds the guest list to the account; it never replaces either one.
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
  /** What the screen shows; `null` until the account list has loaded. */
  slugs: readonly string[] | null
  /** What the server is known to hold. */
  saved: Set<string>
  saving: Set<string>
  loading: boolean
  /** Grows with every change, to spot a list that was read before it. */
  edits: number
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

  function writeGuest(next: readonly string[]): void {
    if (next === guest) return
    guest = next
    storage.write(next)
  }

  const read = (): readonly string[] => account?.slugs ?? guest

  function show(target: Account, slug: string, on: boolean): void {
    target.edits += 1
    target.slugs = withSlug(target.slugs ?? EMPTY, slug, on)
    if (account === target) notify()
  }

  /** Saves one slug, one request at a time, until the server matches the screen. */
  async function push(target: Account, slug: string): Promise<boolean> {
    if (target.saving.has(slug)) return true
    target.saving.add(slug)
    try {
      while (account === target) {
        const on = target.slugs?.includes(slug) ?? false
        if (on === target.saved.has(slug) && !guest.includes(slug)) break
        await remote.save(target.api, slug, on)
        target.edits += 1
        if (on) target.saved.add(slug)
        else target.saved.delete(slug)
        writeGuest(withSlug(guest, slug, false))
      }
      return true
    } catch (error) {
      const gone = error instanceof ApiClientError && error.status === 404
      if (gone) {
        target.saved.delete(slug)
        writeGuest(withSlug(guest, slug, false))
      }
      // A guest slug that could not be added yet stays, and is tried again next time.
      show(target, slug, target.saved.has(slug) || guest.includes(slug))
      return gone
    } finally {
      target.saving.delete(slug)
    }
  }

  /** Reads the account list, then adds what the phone still holds. */
  async function load(): Promise<void> {
    const target = account
    if (!target || target.loading) return
    target.loading = true
    try {
      await open()
      const { edits } = target
      const server = await remote.fetch(target.api)
      // A list read before a change would undo that change on screen.
      if (account !== target || target.edits !== edits || target.saving.size > 0) return
      target.saved = new Set(server)
      const extra = guest.filter((slug) => !target.saved.has(slug))
      target.slugs = newestFirst ? [...extra, ...server] : [...server, ...extra]
      if (extra.length < guest.length) writeGuest(extra)
      notify()
      for (const slug of newestFirst ? [...extra].reverse() : extra) {
        if (account !== target || !(await push(target, slug))) break
      }
    } catch {
      // Keeps what is on screen; the next toggle or return to the app tries again.
    } finally {
      target.loading = false
    }
  }

  function toggle(slug: string): void {
    if (!opened) {
      void open().then(() => toggle(slug))
      return
    }
    const on = !read().includes(slug)
    if (account?.slugs) {
      const target = account
      show(target, slug, on)
      void push(target, slug)
      return
    }
    writeGuest(withSlug(guest, slug, on))
    notify()
    void load()
  }

  return {
    read,
    toggle,
    /** Reads the account list again, for changes made on another device. */
    refresh: load,
    /** Call with the signed-in user's id, or `null` for a guest. */
    setUser(userId: string | null, api: ApiOptions): void {
      if (userId === (account?.userId ?? null)) return
      account = userId
        ? {
            userId,
            api,
            slugs: null,
            saved: new Set(),
            saving: new Set(),
            loading: false,
            edits: 0,
          }
        : null
      notify()
      void load()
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

'use client'

import type { AdminComponentsListRequest, AdminComponentsListResponse } from '@marketplace/shared'
import { useEffect, useMemo, useState } from 'react'
import type { AdminItem, AdminSource } from '../../features/admin/admin-source'

export type AdminSort = NonNullable<AdminComponentsListRequest['sort']>

type Loaded = { request: AdminComponentsListRequest; response: AdminComponentsListResponse }

/* One page of the server's component list. It asks again when the request
   changes, and when the shared `items` do, so a save or a publish can move a
   row in or out of the current filter. */
export function useCatalogPage(
  source: AdminSource,
  request: AdminComponentsListRequest,
  items: AdminItem[],
  enabled: boolean,
) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `items` and `attempt` only re-run the request
  useEffect(() => {
    if (!enabled) return
    let stale = false
    setFailed(false)
    source
      .list(request)
      .then((response) => {
        if (!stale) setLoaded({ request, response })
      })
      .catch(() => {
        if (!stale) setFailed(true)
      })
    return () => {
      stale = true
    }
  }, [source, request, enabled, items, attempt])

  // A shared row is newer than the fetched one; only the server counts installs.
  const rows = useMemo(() => {
    const fresh = new Map(items.map((item) => [item.slug, item]))
    return (loaded?.response.items ?? []).map((row) => {
      const item = fresh.get(row.slug)
      return item ? { ...item, installCount: row.installCount } : row
    })
  }, [loaded, items])

  return {
    rows,
    /** `null` until the first answer. */
    total: loaded?.response.total ?? null,
    /** The rows on screen still answer an older request. */
    pending: loaded?.request !== request,
    failed,
    retry: () => setAttempt((n) => n + 1),
  }
}

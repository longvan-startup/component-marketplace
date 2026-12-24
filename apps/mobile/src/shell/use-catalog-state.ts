/** Catalog items, the active filter and the saved components. */
import type { CatalogComponent } from '@marketplace/shared'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { fetchCatalogList } from '../catalog-client'
import { MOBILE_CATALOG_FIXTURES } from '../data/catalog/catalog-fixtures'
import { type CatalogFilterState, DEFAULT_CATALOG_FILTER } from '../data/catalog/catalog-view'
import { loadSavedSlugs, persistSavedSlugs, toggleSavedSlug } from '../favorites-store'

/** The web reads up to 48 components for the catalog and the search. */
const PAGE_SIZE = 48
const RETRY_MS = 800
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function useCatalogState(apiBaseUrl: string) {
  const [items, setItems] = useState<readonly CatalogComponent[]>(
    __DEV__ ? MOBILE_CATALOG_FIXTURES : [],
  )
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  /* sample data and accounts only exist while developing without an API */
  const [demo, setDemo] = useState(false)
  const [filter, setFilter] = useState<CatalogFilterState>(DEFAULT_CATALOG_FILTER)
  const [savedSlugs, setSavedSlugs] = useState<string[]>([])

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const read = () => fetchCatalogList({ apiBaseUrl, pageSize: PAGE_SIZE })
      /* a sleeping database fails the first request, so it gets one more */
      const page = await read().catch(() => pause(RETRY_MS).then(read))
      setItems(page.items)
      setDemo(false)
      setStatus('ready')
    } catch {
      setDemo(__DEV__)
      setStatus(__DEV__ ? 'ready' : 'error')
    }
  }, [apiBaseUrl])
  useEffect(() => {
    void load()
    let active = true
    void loadSavedSlugs().then((loaded) => {
      if (active) setSavedSlugs(loaded)
    })
    return () => {
      active = false
    }
  }, [load])

  const toggleSave = useCallback((slug: string) => {
    setSavedSlugs((current) => {
      const next = toggleSavedSlug(current, slug)
      void persistSavedSlugs(next)
      return next
    })
  }, [])

  return useMemo(
    () => ({ items, status, demo, filter, setFilter, savedSlugs, toggleSave, load }),
    [items, status, demo, filter, savedSlugs, toggleSave, load],
  )
}
export type CatalogState = ReturnType<typeof useCatalogState>

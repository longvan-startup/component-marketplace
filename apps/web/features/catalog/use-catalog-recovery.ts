'use client'

/**
 * Self-healing client recovery for live catalog screens. When an SSR or ISR
 * render degrades to `unavailable: true` (e.g. cold Neon compute wake-up),
 * this hook automatically retries once in the browser via the catalog source
 * and exposes an in-place `retry` action without a hard page reload.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { type ApiMode, type CatalogItem, createHttpCatalogSource } from './catalog-source'

export function useCatalogRecovery({
  initialItems,
  initialUnavailable = false,
  sourceMode,
}: {
  initialItems: readonly CatalogItem[]
  initialUnavailable?: boolean
  sourceMode: ApiMode
}) {
  const [items, setItems] = useState<readonly CatalogItem[]>(initialItems)
  const [unavailable, setUnavailable] = useState(initialUnavailable)
  const [recovering, setRecovering] = useState(initialUnavailable && sourceMode === 'live')
  const mountedRef = useRef(true)

  useEffect(() => {
    setItems(initialItems)
    setUnavailable(initialUnavailable)
  }, [initialItems, initialUnavailable])

  const load = useCallback(async () => {
    if (sourceMode !== 'live') return
    setRecovering(true)
    try {
      const source = createHttpCatalogSource({ runtime: 'browser' })
      const next = await source.list({ pageSize: 48 })
      if (!mountedRef.current) return
      if (!next.unavailable) {
        setItems(next.items)
        setUnavailable(false)
      } else {
        setUnavailable(true)
      }
    } catch {
      if (mountedRef.current) setUnavailable(true)
    } finally {
      if (mountedRef.current) setRecovering(false)
    }
  }, [sourceMode])

  useEffect(() => {
    mountedRef.current = true
    if (initialUnavailable && sourceMode === 'live') {
      void load()
    }
    return () => {
      mountedRef.current = false
    }
  }, [initialUnavailable, sourceMode, load])

  return { items, unavailable, recovering, retry: load }
}

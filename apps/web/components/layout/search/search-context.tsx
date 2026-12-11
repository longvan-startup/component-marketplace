'use client'

/**
 * Shared state for the header Search popup across desktop and mobile navigation,
 * plus the quick-view DemoBench opened directly from a search result.
 */
import {
  createContext,
  lazy,
  type ReactNode,
  type RefObject,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type ApiMode,
  type CatalogItem,
  createHttpCatalogSource,
  createMockCatalogSource,
} from '../../../features/catalog/catalog-source'
import { getDemoManifest } from '../../../features/demo/demo-source'
import { SearchDialog } from './search-dialog'

const DemoBench = lazy(() =>
  import('../../catalog/demo/demo-bench').then((mod) => ({ default: mod.DemoBench })),
)

export interface OpenSearchOptions {
  /** Element that triggered search so focus can return cleanly on close. */
  originRef?: RefObject<HTMLElement | null>
  /** Keyboard-initiated opens (Ctrl/Cmd+K, /) skip entrance tween for instant response. */
  viaKeyboard?: boolean
}

export interface NavSearchValue {
  open: boolean
  openSearch: (options?: OpenSearchOptions) => void
  closeSearch: () => void
}

const NavSearchContext = createContext<NavSearchValue | null>(null)

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

/** Shares the Search popup dialog and catalog index between desktop and mobile navbars.
 * @param initialItems Published/mock items preloaded by the server shell.
 * @param sourceMode Selects mock or live catalog queries when refreshing items.
 * @param children Site shell subtree containing header triggers and main content.
 */
export function NavSearchProvider({
  initialItems,
  sourceMode,
  children,
}: {
  initialItems: CatalogItem[]
  sourceMode: ApiMode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [animateOpen, setAnimateOpen] = useState(true)
  const [items, setItems] = useState<CatalogItem[]>(initialItems)
  const [loading, setLoading] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [benchItem, setBenchItem] = useState<CatalogItem | null>(null)
  const fallbackFocusRef = useRef<HTMLElement | null>(null)
  const originRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    setItems(initialItems)
  }, [initialItems])

  const loadFallbackItems = useCallback(async () => {
    setLoading(true)
    setUnavailable(false)
    try {
      const source =
        sourceMode === 'live'
          ? createHttpCatalogSource({ runtime: 'browser' })
          : createMockCatalogSource()
      const res = await source.list({ pageSize: 48 })
      setItems(res.items)
      setUnavailable(Boolean(res.unavailable))
    } catch {
      setUnavailable(true)
    } finally {
      setLoading(false)
    }
  }, [sourceMode])

  const openSearch = useCallback(
    (options?: OpenSearchOptions) => {
      if (benchItem) return
      originRef.current =
        options?.originRef?.current ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null)
      fallbackFocusRef.current = originRef.current
      setAnimateOpen(!options?.viaKeyboard)
      setOpen(true)
      if (items.length === 0 && !loading) void loadFallbackItems()
    },
    [benchItem, items.length, loading, loadFallbackItems],
  )

  const closeSearch = useCallback(() => {
    setOpen(false)
    const target = originRef.current
    requestAnimationFrame(() => target?.focus())
  }, [])

  const selectItem = useCallback((item: CatalogItem) => {
    setOpen(false)
    setBenchItem(item)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (open) closeSearch()
        else openSearch({ viaKeyboard: true })
        return
      }
      if (event.key === '/' && !open && !benchItem && !isEditableTarget(event.target)) {
        event.preventDefault()
        openSearch({ viaKeyboard: true })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, benchItem, openSearch, closeSearch])

  const value = useMemo<NavSearchValue>(
    () => ({ open, openSearch, closeSearch }),
    [open, openSearch, closeSearch],
  )

  return (
    <NavSearchContext.Provider value={value}>
      {children}
      {open ? (
        <SearchDialog
          items={items}
          loading={loading}
          unavailable={unavailable}
          animateEntrance={animateOpen}
          originRef={originRef}
          onRetry={() => void loadFallbackItems()}
          onSelectItem={selectItem}
          onClose={closeSearch}
        />
      ) : null}
      {benchItem ? (
        <Suspense fallback={null}>
          <DemoBench
            demo={getDemoManifest(benchItem.slug)}
            item={benchItem}
            sourceMode={sourceMode}
            originRef={fallbackFocusRef}
            onClose={() => {
              setBenchItem(null)
              const target = fallbackFocusRef.current
              requestAnimationFrame(() => target?.focus())
            }}
          />
        </Suspense>
      ) : null}
    </NavSearchContext.Provider>
  )
}

/** Reads the shared header Search popup controller from the nearest `NavSearchProvider`.
 * @returns The open state and imperative open/close controls for the Search popup.
 * @throws If called outside `NavSearchProvider`.
 */
export function useNavSearch(): NavSearchValue {
  const value = useContext(NavSearchContext)
  if (!value) throw new Error('useNavSearch must be used inside NavSearchProvider')
  return value
}

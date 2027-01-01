/** Builds the shared navigation: tabs, page stack, search and the popup. */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Linking } from 'react-native'

import { DEFAULT_CATALOG_FILTER } from '../../data/catalog/catalog-view'
import type { BenchTarget } from '../../features/catalog/bench/bench'
import type { OriginRect } from '../../features/catalog/bench/use-bench-motion'
import type { HubStart } from '../../features/community/state/use-hub'
import type { CatalogState } from '../use-catalog-state'
import { linkTarget } from './links'
import type { Nav } from './nav-context'
import { useRoutes } from './routes'
import { useTabs } from './use-tabs'

export function useNavState({ items, status, setFilter }: CatalogState) {
  const tabs = useTabs()
  const { current: route, open, back, clear, replace } = useRoutes()
  const [bench, setBench] = useState<BenchTarget | null>(null)
  const [search, setSearch] = useState<{ origin: OriginRect | null } | null>(null)
  /* a new key starts the hub over, even when it is on screen already */
  const [community, setCommunity] = useState<{ key: number; start: HubStart }>({
    key: 0,
    start: {},
  })
  const [linked, setLinked] = useState<string | null>(null)
  const { activeTab, visit, setActiveTab } = tabs

  const goTab = useCallback<Nav['goTab']>(
    (tab) => {
      clear()
      setActiveTab(tab)
    },
    [clear, setActiveTab],
  )
  const openCommunity = useCallback<Nav['openCommunity']>(
    (start = {}) => {
      setCommunity(({ key }) => ({ key: key + 1, start }))
      goTab('community')
    },
    [goTab],
  )

  const nav = useMemo<Nav>(() => {
    const openBench: Nav['openBench'] = (item, origin = null) => setBench({ item, origin })
    const openCatalog: Nav['openCatalog'] = (filter) => {
      setFilter({ ...DEFAULT_CATALOG_FILTER, ...filter })
      goTab('catalog')
    }
    return {
      tab: activeTab,
      visit,
      route,
      goTab,
      open,
      replace,
      back,
      openCatalog,
      openSearch: (origin) => setSearch({ origin: origin ?? null }),
      openBench,
      openComponent: (slug) => {
        const found = items.find((item) => item.slug === slug)
        if (found) openBench(found)
        else openCatalog()
      },
      openCommunity,
    }
  }, [activeTab, visit, route, goTab, openCommunity, open, replace, back, setFilter, items])

  useEffect(() => {
    const follow = (link: string | null | undefined) => {
      const target = link ? linkTarget(link) : null
      if (!target) return
      if ('route' in target) open(target.route)
      else if ('tab' in target) goTab(target.tab)
      else if ('component' in target) setLinked(target.component)
      else openCommunity('compose' in target ? { compose: {} } : { chat: true })
    }
    void Linking.getInitialURL().then(follow)
    const subscription = Linking.addEventListener('url', (event) => follow(event.url))
    return () => subscription.remove()
  }, [open, openCommunity, goTab])

  /* a linked component waits for the catalog, then opens over it */
  useEffect(() => {
    if (!linked || status === 'loading') return
    setLinked(null)
    nav.openCatalog()
    nav.openComponent(linked)
  }, [linked, status, nav])

  return {
    nav,
    tabs,
    bench,
    closeBench: () => setBench(null),
    search,
    closeSearch: () => setSearch(null),
    community,
  }
}

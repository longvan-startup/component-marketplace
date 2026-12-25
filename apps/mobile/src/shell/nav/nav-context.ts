/** Navigation the whole app shares: tabs, pages, search and the component popup. */
import type { CatalogComponent } from '@marketplace/shared'
import { createContext, useContext } from 'react'

import type { CatalogFilterState } from '../../data/catalog/catalog-view'
import type { OriginRect } from '../../features/catalog/bench/use-bench-motion'
import type { HubStart } from '../../features/community/state/use-hub'
import type { MobileTabId } from '../../ui/floating-tab-bar'
import type { Route } from './routes'

export interface Nav {
  tab: MobileTabId
  route: Route | null
  /** counts every tab press, so the active tab can go back to its top */
  visit: number
  goTab: (tab: MobileTabId) => void
  open: (route: Route) => void
  /** swaps the page on top instead of stacking another one */
  replace: (route: Route) => void
  back: () => void
  /** opens the catalog with only this filter on */
  openCatalog: (filter?: Partial<CatalogFilterState>) => void
  openSearch: (origin?: OriginRect) => void
  openBench: (item: CatalogComponent, origin?: OriginRect | null) => void
  /** opens the popup of a component by name, or the catalog when it is not listed */
  openComponent: (slug: string) => void
  /** opens the hub on its feed, a component group or the chat room */
  openCommunity: (start?: HubStart) => void
}

const NavContext = createContext<Nav | null>(null)
export const NavProvider = NavContext.Provider

export function useNav(): Nav {
  const nav = useContext(NavContext)
  if (!nav) throw new Error('useNav needs a NavProvider')
  return nav
}

/**
 * Site shell — NavBar + Footer around every page. Server Component on
 * purpose: fetches initial catalog index for the global Search popup through
 * `getCatalogSource()`, while interactive session and search state stay in
 * shared client providers.
 */

import { resolveApiMode as resolveAuthApiMode } from '@marketplace/web-kit/session/auth-source'
import { NavSessionFeedback, NavSessionProvider } from '@marketplace/web-kit/session/nav-session'
import type { ReactNode } from 'react'
import { AmbientProvider } from '../../features/audio/ambient-provider'
import {
  getCatalogSource,
  resolveApiMode as resolveCatalogApiMode,
} from '../../features/catalog/catalog-source'
import { AccountListsSync } from '../../features/synced-slugs/account-lists-sync'
import { Footer } from './footer/footer'
import { FooterVisibility, SiteFrame, SiteMain } from './footer/footer-visibility'
import { NavBar } from './nav/nav-bar'
import { SamePageScroll } from './same-page-scroll'
import { NavSearchProvider } from './search/search-context'

export async function SiteShell({ children }: { children: ReactNode }) {
  const catalogMode = resolveCatalogApiMode()
  const initialSearch = await getCatalogSource()
    .list({ pageSize: 48 })
    .then((result) => result.items)
    .catch(() => [])

  return (
    <AmbientProvider>
      <NavSessionProvider apiMode={resolveAuthApiMode()}>
        <AccountListsSync />
        <NavSearchProvider initialItems={initialSearch} sourceMode={catalogMode}>
          <SamePageScroll />
          <SiteFrame>
            <NavBar />
            <NavSessionFeedback />
            <SiteMain>{children}</SiteMain>
            <FooterVisibility>
              <Footer />
            </FooterVisibility>
          </SiteFrame>
        </NavSearchProvider>
      </NavSessionProvider>
    </AmbientProvider>
  )
}

/**
 * Site shell — NavBar + Footer around every page. Server Component on
 * purpose: fetches initial catalog index for the global Search popup through
 * `getCatalogSource()`, while interactive session and search state stay in
 * shared client providers.
 */
import type { ReactNode } from 'react'
import { AmbientProvider } from '../../features/audio/ambient-provider'
import { resolveApiMode as resolveAuthApiMode } from '../../features/auth/auth-source'
import {
  getCatalogSource,
  resolveApiMode as resolveCatalogApiMode,
} from '../../features/catalog/catalog-source'
import { Footer } from './footer/footer'
import { FooterVisibility, SiteFrame, SiteMain } from './footer/footer-visibility'
import { AmbientMusicButton } from './nav/ambient-music-button'
import { NavBar } from './nav/nav-bar'
import { NavSessionFeedback, NavSessionProvider } from './nav/nav-session'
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
        <NavSearchProvider initialItems={initialSearch} sourceMode={catalogMode}>
          <SiteFrame>
            <NavBar />
            <NavSessionFeedback />
            <SiteMain>{children}</SiteMain>
            <FooterVisibility>
              <Footer />
            </FooterVisibility>
            <AmbientMusicButton />
          </SiteFrame>
        </NavSearchProvider>
      </NavSessionProvider>
    </AmbientProvider>
  )
}

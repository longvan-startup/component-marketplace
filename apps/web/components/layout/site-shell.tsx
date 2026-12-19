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
          <div className="flex min-h-screen flex-col bg-background text-foreground">
            <NavBar />
            <NavSessionFeedback />
            {/* min-h: the viewport minus the navbar (72px), so a short page still
                pushes the footer below the first screen; it shows after scrolling. */}
            <main className="mx-auto min-h-[calc(100svh-4.5rem)] w-full max-w-5xl flex-1 px-4 py-8">
              {children}
            </main>
            <Footer />
            <AmbientMusicButton />
          </div>
        </NavSearchProvider>
      </NavSessionProvider>
    </AmbientProvider>
  )
}

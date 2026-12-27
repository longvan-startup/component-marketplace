'use client'

/** The marketplace address for Client Components; the root layout reads it from the environment. */
import { createContext, type ReactNode, useContext } from 'react'

const MarketplaceUrlContext = createContext<string | null>(null)

export function MarketplaceUrlProvider({ url, children }: { url: string; children: ReactNode }) {
  return <MarketplaceUrlContext.Provider value={url}>{children}</MarketplaceUrlContext.Provider>
}

/**
 * @returns The origin of the public marketplace site, without a trailing slash.
 * @throws Error when no MarketplaceUrlProvider is above the component.
 */
export function useMarketplaceUrl(): string {
  const url = useContext(MarketplaceUrlContext)
  if (!url) throw new Error('useMarketplaceUrl must be used inside MarketplaceUrlProvider')
  return url
}

import type { RegistryResponse } from '@marketplace/shared'
import { registryResponseSchema } from '@marketplace/shared'
import { apiFetchJson } from '../../lib/api-client'
import type { ApiMode, CatalogItem } from './catalog-source'

/** Loads the verified Free release for one catalog item. */
export async function getCatalogRegistryRelease(
  item: CatalogItem,
  sourceMode: ApiMode,
  deps: { fetchImpl?: typeof fetch; publicApiUrl?: string } = {},
): Promise<RegistryResponse['item'] | null> {
  if (sourceMode !== 'live' || item.accessTier !== 'free') return null

  try {
    const payload = await apiFetchJson<unknown>(`/registry/${encodeURIComponent(item.slug)}`, {
      runtime: 'browser',
      fetchImpl: deps.fetchImpl,
      publicApiUrl: deps.publicApiUrl,
    })
    const release = registryResponseSchema.parse(payload).item
    if (release.slug !== item.slug || release.version !== item.latestVersion) return null
    return release
  } catch {
    return null
  }
}

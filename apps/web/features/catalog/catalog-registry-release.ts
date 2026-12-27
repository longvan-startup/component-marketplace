import type { RegistryResponse } from '@marketplace/shared'
import { registryResponseSchema } from '@marketplace/shared'
import { ApiClientError, apiFetchJson } from '@marketplace/web-kit/lib/api-client'
import type { ApiMode, CatalogItem } from './catalog-source'

/**
 * What the registry said about one release. The API decides who may read a Pro
 * source (session plus an active Pro plan, or a personal access token), so the
 * web only reports the answer: `401` means sign in, `403` means a plan is
 * missing.
 */
export type RegistryReleaseResult =
  | { status: 'ready'; release: RegistryResponse['item'] }
  | { status: 'mock' }
  | { status: 'unauthenticated' }
  | { status: 'membership-required' }
  | { status: 'unavailable' }

/** Loads the verified release for one catalog item, sending the session cookie. */
export async function getCatalogRegistryRelease(
  item: CatalogItem,
  sourceMode: ApiMode,
  deps: { fetchImpl?: typeof fetch; publicApiUrl?: string } = {},
): Promise<RegistryReleaseResult> {
  if (sourceMode !== 'live') return { status: 'mock' }

  try {
    const payload = await apiFetchJson<unknown>(`/registry/${encodeURIComponent(item.slug)}`, {
      runtime: 'browser',
      credentials: 'include',
      fetchImpl: deps.fetchImpl,
      publicApiUrl: deps.publicApiUrl,
    })
    const release = registryResponseSchema.parse(payload).item
    if (release.slug !== item.slug || release.version !== item.latestVersion) {
      return { status: 'unavailable' }
    }
    return { status: 'ready', release }
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.status === 401) return { status: 'unauthenticated' }
      if (error.status === 403) return { status: 'membership-required' }
    }
    return { status: 'unavailable' }
  }
}

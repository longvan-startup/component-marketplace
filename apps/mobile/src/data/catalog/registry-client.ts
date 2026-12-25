/** Loads the verified source release of a component. */
import {
  type CatalogComponent,
  type RegistryResponse,
  registryResponseSchema,
} from '@marketplace/shared'

import { sessionInit } from '../http/session-cookie'

export type RegistryRelease = RegistryResponse['item']
export type ReleaseResult =
  | { status: 'ready'; release: RegistryRelease }
  | { status: 'mock' | 'unauthenticated' | 'membership-required' | 'unavailable' }

/** The API decides who may read a Pro source: 401 needs a session, 403 a plan. */
export async function fetchRelease(
  item: Pick<CatalogComponent, 'slug' | 'latestVersion'>,
  options: { apiBaseUrl: string; live: boolean; fetchImpl?: typeof fetch },
): Promise<ReleaseResult> {
  if (!options.live) return { status: 'mock' }
  const session = sessionInit()
  try {
    const response = await (options.fetchImpl ?? fetch)(
      `${options.apiBaseUrl}/registry/${encodeURIComponent(item.slug)}`,
      {
        headers: { Accept: 'application/json', ...session.headers },
        credentials: session.credentials,
      },
    )
    if (response.status === 401) return { status: 'unauthenticated' }
    if (response.status === 403) return { status: 'membership-required' }
    if (!response.ok) return { status: 'unavailable' }
    const release = registryResponseSchema.parse(await response.json()).item
    const matches = release.slug === item.slug && release.version === item.latestVersion
    return matches ? { status: 'ready', release } : { status: 'unavailable' }
  } catch {
    return { status: 'unavailable' }
  }
}

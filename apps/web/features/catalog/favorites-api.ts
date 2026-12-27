/**
 * Live HTTP adapter for user favorite components (`/me/favorites`, issue #439 §3).
 * Validates responses against `@marketplace/shared` and forwards session cookies.
 */
import {
  type FavoriteMutationResponse,
  type FavoriteSlugsResponse,
  favoriteMutationResponseSchema,
  favoriteSlugsResponseSchema,
} from '@marketplace/shared'
import { apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'

export interface FavoritesApiOptions {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
  runtime?: 'browser' | 'server'
}

export async function fetchFavoriteSlugs(
  options: FavoritesApiOptions = {},
): Promise<FavoriteSlugsResponse> {
  const raw = await apiFetchJson<unknown>('/me/favorites', {
    credentials: 'include',
    ...options,
  })
  return favoriteSlugsResponseSchema.parse(raw)
}

export async function setFavoriteSlug(
  slug: string,
  favorited: boolean,
  options: FavoritesApiOptions = {},
): Promise<FavoriteMutationResponse> {
  const raw = await apiMutateJson<unknown>(`/me/favorites/${encodeURIComponent(slug)}`, undefined, {
    method: favorited ? 'PUT' : 'DELETE',
    credentials: 'include',
    ...options,
  })
  return favoriteMutationResponseSchema.parse(raw)
}

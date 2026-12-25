/** Where an account keeps its favorites and its joined groups (issue #439 §3). */
import {
  favoriteMutationResponseSchema,
  favoriteSlugsResponseSchema,
  joinedComponentMutationResponseSchema,
  joinedComponentsResponseSchema,
} from '@marketplace/shared'

import { type ApiOptions, apiGet, apiMutate } from '../http/api-client'
import type { SlugRemote } from './synced-slugs'

const put = (path: string, slug: string, on: boolean, api: ApiOptions) =>
  apiMutate(`${path}/${encodeURIComponent(slug)}`, undefined, {
    ...api,
    method: on ? 'PUT' : 'DELETE',
  })

export const favoritesRemote: SlugRemote = {
  fetch: async (api) => favoriteSlugsResponseSchema.parse(await apiGet('/me/favorites', api)).slugs,
  save: async (api, slug, on) =>
    favoriteMutationResponseSchema.parse(await put('/me/favorites', slug, on, api)),
}

export const joinedRemote: SlugRemote = {
  fetch: async (api) =>
    joinedComponentsResponseSchema.parse(await apiGet('/community/memberships', api)).slugs,
  save: async (api, slug, on) =>
    joinedComponentMutationResponseSchema.parse(await put('/community/memberships', slug, on, api)),
}

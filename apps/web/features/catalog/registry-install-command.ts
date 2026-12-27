/**
 * Install commands for the shadcn CLI, built from the public API origin.
 * The API serves `GET /r/:slug.json` in the shadcn registry-item shape. A Free
 * item installs from its URL. A Pro item needs a bearer token, so it goes
 * through a named registry in `components.json`.
 */
import { resolveApiBaseUrl } from '@marketplace/web-kit/lib/api-client'

/** Name of the registry in the user's `components.json`. */
export const REGISTRY_NAMESPACE = '@luva'

/** Environment variable the Pro snippet reads the token from. */
export const TOKEN_VARIABLE = 'LUVA_TOKEN'

/**
 * Turns the browser API base into an absolute URL a terminal can reach.
 * The default base is the same-origin path `/api`, which means nothing outside
 * the browser, so it gets the page origin in front.
 */
export function absoluteApiUrl(apiBase: string, pageOrigin: string): string {
  const base = apiBase.replace(/\/$/, '')
  return base.startsWith('/') ? `${pageOrigin.replace(/\/$/, '')}${base}` : base
}

/** The API URL a terminal can reach, from the same base the browser uses. */
export function browserApiUrl(pageOrigin: string): string {
  return absoluteApiUrl(resolveApiBaseUrl('browser'), pageOrigin)
}

/**
 * `npx shadcn@latest add <url>` for a Free component. A version is added only
 * when it is not the latest, because the API serves the latest by default.
 */
export function freeInstallCommand(input: {
  apiUrl: string
  slug: string
  version?: string
  latestVersion: string
}): string {
  const pinned =
    input.version && input.version !== input.latestVersion
      ? `?version=${encodeURIComponent(input.version)}`
      : ''
  return `npx shadcn@latest add ${input.apiUrl}/r/${input.slug}.json${pinned}`
}

/** The `components.json` entry that sends the token with every Pro request. */
export function proRegistryConfig(apiUrl: string): string {
  return JSON.stringify(
    {
      registries: {
        [REGISTRY_NAMESPACE]: {
          url: `${apiUrl}/r/{name}.json`,
          headers: { Authorization: `Bearer \${${TOKEN_VARIABLE}}` },
        },
      },
    },
    null,
    2,
  )
}

/** `npx shadcn@latest add @luva/<slug>` for a Pro component. */
export function proInstallCommand(slug: string): string {
  return `npx shadcn@latest add ${REGISTRY_NAMESPACE}/${slug}`
}

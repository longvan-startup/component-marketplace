/**
 * Settings of the admin app, read from environment variables on the server
 * while it runs, so the same build works on any host.
 */
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'

type Env = Record<string, string | undefined>

const DEV_MARKETPLACE_URL = 'http://localhost:3000'

/**
 * Sample data opens the admin gate to everyone, so production never falls back to it.
 * @throws Error in production unless `API_MODE=live`.
 */
export function resolveAdminApiMode(env: Env = process.env): ApiMode {
  if (env.API_MODE === 'live') return 'live'
  if (env.NODE_ENV === 'production') {
    throw new Error('The admin app needs API_MODE=live in production.')
  }
  return 'mock'
}

/**
 * The public marketplace site: "back to site" links, password reset and live previews.
 * @returns The origin, without a trailing slash.
 * @throws Error in production when `MARKETPLACE_URL` is missing, or when it is not an http(s) URL.
 */
export function resolveMarketplaceUrl(env: Env = process.env): string {
  const value = env.MARKETPLACE_URL?.trim()
  if (!value) {
    if (env.NODE_ENV === 'production') {
      throw new Error('The admin app needs MARKETPLACE_URL in production.')
    }
    return DEV_MARKETPLACE_URL
  }
  const url = URL.canParse(value) ? new URL(value) : null
  if (!url || !/^https?:$/.test(url.protocol)) {
    throw new Error('MARKETPLACE_URL must be a full http(s) URL.')
  }
  return url.origin
}

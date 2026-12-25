/** Live Luva UI site. Override with EXPO_PUBLIC_WEB_URL to test a local or preview build. */
export const DEFAULT_WEB_BASE_URL = 'https://component-marketplace-theta.vercel.app'

export function resolveWebBaseUrl(value: string | undefined): string {
  const url = new URL(value && value.length > 0 ? value : DEFAULT_WEB_BASE_URL)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Web base URL must be an absolute http(s) URL')
  }
  return url.origin
}

/** Expo inlines EXPO_PUBLIC_* only when the full name is written out. */
export const WEB_BASE_URL = resolveWebBaseUrl(process.env.EXPO_PUBLIC_WEB_URL)

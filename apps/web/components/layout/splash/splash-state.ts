/**
 * First-visit splash state and pre-hydration head script.
 *
 * The splash plays once per browser session (sessionStorage), never inside
 * embedded `/runtime/*` demo iframes, and never when the user prefers reduced
 * motion. The inline head script sets `data-splash="pending"` on `<html>`
 * before first paint so the underlying page never flashes before the launch
 * curtain runs.
 */

export const SPLASH_STORAGE_KEY = 'luva-splash-seen'
export const SPLASH_ATTR = 'data-splash'
export const RUNTIME_PREFIX = '/runtime/'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export interface SplashDecisionInput {
  pathname: string
  seenInSession: boolean
  reducedMotion: boolean
}

/** Pure decision helper — returns `true` only on a fresh, eligible visit. */
export function shouldShowSplash({
  pathname,
  seenInSession,
  reducedMotion,
}: SplashDecisionInput): boolean {
  if (reducedMotion || seenInSession) return false
  if (pathname.includes(RUNTIME_PREFIX)) return false
  return true
}

/**
 * Self-contained inline script for `<head>` (mirrors `THEME_INIT_SCRIPT`).
 * Sets `data-splash="pending"` before first paint on an eligible first visit.
 */
export const SPLASH_INIT_SCRIPT = `(function(){try{if(location.pathname.indexOf('${RUNTIME_PREFIX}')!==-1)return;if(window.matchMedia('${REDUCED_MOTION_QUERY}').matches)return;if(sessionStorage.getItem('${SPLASH_STORAGE_KEY}')==='1')return;document.documentElement.setAttribute('${SPLASH_ATTR}','pending')}catch(e){}})()`

/** True when the pre-hydration script armed the splash for this page load. */
export function isSplashPending(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.getAttribute(SPLASH_ATTR) === 'pending'
}

/** Marks the current browser session as launched so later navigations skip it. */
export function markSplashSeen(): void {
  try {
    sessionStorage.setItem(SPLASH_STORAGE_KEY, '1')
  } catch {}
}

/** Clears the pre-hydration attribute on `<html>` once the curtain finishes. */
export function clearSplashAttribute(): void {
  if (typeof document === 'undefined') return
  document.documentElement.removeAttribute(SPLASH_ATTR)
}

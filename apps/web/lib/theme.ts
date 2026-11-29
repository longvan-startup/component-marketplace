/**
 * Light and dark theme. The theme is the `data-theme` attribute on <html>; the
 * colours for each value live in app/globals.css. The choice is remembered in
 * localStorage, and before any choice the system preference decides.
 */
export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'luva-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

/**
 * Runs in <head> before the first paint, so a dark visit never flashes white.
 * It must stay self-contained: it is plain text inside a script tag.
 */
export const THEME_INIT_SCRIPT = `(function(){var t;try{t=localStorage.getItem('${STORAGE_KEY}')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia('${DARK_QUERY}').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)})()`

/** The theme the page shows now. Browser only. */
export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

/** Shows `theme` and remembers it. Storage can be blocked; the page still switches. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {}
}

/**
 * Puts the attribute back from the stored choice. React's development remount
 * clears attributes it does not manage, which would drop the one the head
 * script set.
 */
export function restoreTheme(): void {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(STORAGE_KEY)
  } catch {}
  const system: Theme = window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
  document.documentElement.dataset.theme = stored === 'light' || stored === 'dark' ? stored : system
}

/** Calls `onChange` whenever the theme attribute changes. Returns the unsubscribe. */
export function subscribeTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

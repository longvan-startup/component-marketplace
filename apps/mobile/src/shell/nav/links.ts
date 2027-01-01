/** Turns a luva:// link into the page of the app that shows the same web address. */
import type { MobileTabId } from '../../ui/floating-tab-bar'
import type { LegalSection, Route } from './routes'

export type LinkTarget =
  | { route: Route }
  | { tab: MobileTabId }
  | { component: string }
  | { chat: true }
  | { compose: true }

const TABS: Record<string, MobileTabId> = {
  '': 'explore',
  components: 'catalog',
  community: 'community',
  account: 'account',
}
const PAGES: Record<string, Route> = {
  pricing: { name: 'pricing' },
  guides: { name: 'guides' },
  faq: { name: 'faq' },
  login: { name: 'login' },
  register: { name: 'register' },
  'forgot-password': { name: 'forgot' },
  'account/security': { name: 'security' },
}
const LEGAL: readonly string[] = ['terms', 'privacy', 'license']
/** Opened by the development build, and by the browser at the end of a sign-in. */
const NOT_PAGES: readonly string[] = ['expo-development-client', 'signed-in']

export function linkTarget(link: string): LinkTarget | null {
  const match = /^luva:\/\/\/?([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/.exec(link)
  if (!match) return null
  const path = (match[1] ?? '').replace(/\/+$/, '')
  const query = new URLSearchParams(match[2] ?? '')
  if (NOT_PAGES.includes(path)) return null
  if (path === 'reset-password') {
    return { route: { name: 'reset', token: query.has('error') ? null : query.get('token') } }
  }
  if (path === 'verify-email/success') {
    return { route: { name: 'verify', ok: !query.has('error') } }
  }
  if (path === 'chat') return { chat: true }
  if (path === 'community/new') return { compose: true }
  if (path === 'legal') {
    const section = LEGAL.includes(match[3] ?? '') ? (match[3] as LegalSection) : undefined
    return { route: { name: 'legal', section } }
  }
  const component = path === 'components' ? query.get('open') : null
  if (component) return { component }
  const thread = /^community\/threads\/([^/]+)$/.exec(path)?.[1]
  if (thread) return { route: { name: 'thread', id: thread } }
  const tab = TABS[path]
  if (tab) return { tab }
  return { route: PAGES[path] ?? { name: 'not-found', path: `/${path}` } }
}

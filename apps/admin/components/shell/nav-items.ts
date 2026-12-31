import { stripLocale } from '@marketplace/web-kit/i18n/config'
import { IconCube, IconOverview, IconRelease, IconUsers } from '../admin-icons'

export type AdminPage = 'overview' | 'components' | 'users' | 'controlRoom'

/** Admin pages that exist, in sidebar order. Links stay without a language
 * prefix, like every internal link. */
export const ADMIN_PAGES = [
  { key: 'overview', href: '/', Icon: IconOverview },
  { key: 'components', href: '/components', Icon: IconCube },
  { key: 'users', href: '/users', Icon: IconUsers },
  { key: 'controlRoom', href: '/control-room', Icon: IconRelease },
] as const satisfies readonly { key: AdminPage; href: string; Icon: unknown }[]

/** Which admin page a pathname belongs to. */
export function activeAdminPage(pathname: string): AdminPage {
  const route = stripLocale(pathname)
  if (route.startsWith('/users')) return 'users'
  if (route.startsWith('/components')) return 'components'
  if (route.startsWith('/control-room')) return 'controlRoom'
  return 'overview'
}

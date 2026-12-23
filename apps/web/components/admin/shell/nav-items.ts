import { stripLocale } from '../../../i18n/config'
import { IconChart, IconCube, IconOverview, IconSettings, IconUsers } from '../admin-icons'

export type AdminPage = 'overview' | 'components' | 'users'
export type AdminSoon = 'revenue' | 'settings'

/** Admin pages that exist, in sidebar order. Links stay without a language
 * prefix, like every internal link. */
export const ADMIN_PAGES = [
  { key: 'overview', href: '/admin', Icon: IconOverview },
  { key: 'components', href: '/admin/components', Icon: IconCube },
  { key: 'users', href: '/admin/users', Icon: IconUsers },
] as const satisfies readonly { key: AdminPage; href: string; Icon: unknown }[]

/** Shown greyed out with a "soon" badge until their API exists. */
export const ADMIN_SOON = [
  { key: 'revenue', Icon: IconChart },
  { key: 'settings', Icon: IconSettings },
] as const satisfies readonly { key: AdminSoon; Icon: unknown }[]

/** Which admin page a pathname belongs to. */
export function activeAdminPage(pathname: string): AdminPage {
  const route = stripLocale(pathname)
  if (route.startsWith('/admin/users')) return 'users'
  if (route.startsWith('/admin/components')) return 'components'
  return 'overview'
}

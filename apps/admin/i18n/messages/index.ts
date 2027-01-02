/**
 * Every piece of admin text, by area. Each area file holds the Vietnamese
 * messages and an English object typed from them, so a missing or extra key
 * fails the typecheck. Add new text here, never in a component.
 */
import type { CatalogCategory } from '@marketplace/shared'
import type { Locale } from '@marketplace/web-kit/i18n/config'
import { adminAccess } from './access'
import { adminCatalog } from './catalog'
import { controlRoom } from './control-room'
import { controlRoomActions } from './control-room-actions'
import { adminOverview } from './overview'
import { adminShell } from './shell'
import { signIn } from './sign-in'
import { status } from './status'
import { adminUsers } from './users'

const categories: Record<Locale, Record<CatalogCategory, string>> = {
  vi: { animation: 'Hiệu ứng', 'react-component': 'Component React', tool: 'Công cụ' },
  en: { animation: 'Animation', 'react-component': 'React component', tool: 'Tool' },
}

export function messagesFor(locale: Locale) {
  return {
    access: adminAccess[locale],
    catalog: adminCatalog[locale],
    categories: categories[locale],
    controlRoom: controlRoom[locale],
    controlRoomActions: controlRoomActions[locale],
    overview: adminOverview[locale],
    shell: adminShell[locale],
    signIn: signIn[locale],
    status: status[locale],
    users: adminUsers[locale],
  }
}

export type Messages = ReturnType<typeof messagesFor>

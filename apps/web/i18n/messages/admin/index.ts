/** Admin area text, by page. */
import { adminCatalog } from './catalog'
import { adminOverview } from './overview'
import { adminShell } from './shell'
import { adminUsers } from './users'

export const admin = {
  vi: {
    shell: adminShell.vi,
    overview: adminOverview.vi,
    catalog: adminCatalog.vi,
    users: adminUsers.vi,
  },
  en: {
    shell: adminShell.en,
    overview: adminOverview.en,
    catalog: adminCatalog.en,
    users: adminUsers.en,
  },
}

/** Admin area text, by page. */
import { adminCatalog } from './catalog'
import { adminOverview } from './overview'
import { adminShell } from './shell'

export const admin = {
  vi: { shell: adminShell.vi, overview: adminOverview.vi, catalog: adminCatalog.vi },
  en: { shell: adminShell.en, overview: adminOverview.en, catalog: adminCatalog.en },
}

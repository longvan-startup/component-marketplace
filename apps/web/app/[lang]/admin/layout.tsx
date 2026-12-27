import { resolveApiMode } from '@marketplace/web-kit/session/auth-source'
import { NavSessionProvider } from '@marketplace/web-kit/session/nav-session'
import type { Metadata } from 'next'
import { AdminDataProvider } from '@/components/admin/admin-data'
import { AdminShell } from '@/components/admin/shell/admin-shell'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const title = (await getMessages()).admin.shell.metaTitle
  return {
    title: { default: title, template: `%s · ${title}` },
    robots: { index: false, follow: false },
  }
}

/* The admin area has its own frame instead of the site navbar and footer.
   Access is decided by the admin API: 401, 403 and outages show a gate. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const apiMode = resolveApiMode()
  return (
    <NavSessionProvider apiMode={apiMode}>
      <AdminDataProvider apiMode={apiMode}>
        <AdminShell>{children}</AdminShell>
      </AdminDataProvider>
    </NavSessionProvider>
  )
}

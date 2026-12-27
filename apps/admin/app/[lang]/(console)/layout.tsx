import { NavSessionProvider } from '@marketplace/web-kit/session/nav-session'
import { AdminDataProvider } from '@/components/admin-data'
import { AdminShell } from '@/components/shell/admin-shell'
import { resolveAdminApiMode } from '@/features/config/runtime-config'

/* The API decides access: 401, 403 and outages show a gate instead of the pages. */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const apiMode = resolveAdminApiMode()
  return (
    <NavSessionProvider apiMode={apiMode}>
      <AdminDataProvider apiMode={apiMode}>
        <AdminShell>{children}</AdminShell>
      </AdminDataProvider>
    </NavSessionProvider>
  )
}

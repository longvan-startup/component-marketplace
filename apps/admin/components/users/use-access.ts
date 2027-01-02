'use client'

import { can, type Permission, type UserRole } from '@marketplace/shared'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { useMemo } from 'react'
import { getAccessSource } from '../../features/admin/access-source'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'

/** What the signed-in person may do with accounts. Sample data shows everything. */
export function useAccess() {
  const { apiMode } = useAdminData()
  const { user } = useNavSession()
  const role: UserRole | undefined = apiMode === 'mock' ? 'super_admin' : user?.role
  const source = useMemo(() => getAccessSource(apiMode), [apiMode])
  return { source, userId: user?.id, may: (permission: Permission) => can(role, permission) }
}

export function useRoleLabel() {
  const t = useMessages().users
  const labels: Record<UserRole, string> = {
    user: t.roleUser,
    seller: t.roleSeller,
    admin: t.roleAdmin,
    super_admin: t.roleSuperAdmin,
  }
  return (role: string) => labels[role as UserRole] ?? role
}

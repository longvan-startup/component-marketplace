/**
 * Makes the first super admin (issue #559). Run once by the project owner,
 * through the "Grant first super admin" workflow. After that, super admins
 * change roles in the API. Never prints the email address.
 */

import { createDbHandle, type DatabaseHandle, schema } from '@marketplace/db'
import { and, eq, sql } from 'drizzle-orm'

const { users, adminAuditLog } = schema

export type BootstrapResult = 'granted' | 'super-admin-exists' | 'no-verified-account'

export function grantFirstSuperAdmin(db: DatabaseHandle, email: string): Promise<BootstrapResult> {
  return db.db.transaction(async (tx) => {
    // Two runs at the same time would both see no super admin without this.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('grant-first-super-admin'))`)
    const [existing] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'super_admin'))
      .limit(1)
    if (existing) return 'super-admin-exists'

    const [account] = await tx
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(and(eq(users.email, email.trim().toLowerCase()), eq(users.emailVerified, true)))
      .for('update')
    if (!account) return 'no-verified-account'

    await tx.update(users).set({ role: 'super_admin' }).where(eq(users.id, account.id))
    await tx.insert(adminAuditLog).values({
      targetUserId: account.id,
      action: 'role_changed',
      fromValue: account.role,
      toValue: 'super_admin',
      reason: 'First super admin, granted by the project owner',
    })
    return 'granted'
  })
}

if (import.meta.main) {
  const url = process.env.DATABASE_URL
  const email = process.env.SUPER_ADMIN_EMAIL
  if (!url || !email) {
    console.error('DATABASE_URL and SUPER_ADMIN_EMAIL are required')
    process.exit(1)
  }
  const handle = createDbHandle(url, { connectTimeout: 15, max: 1 })
  try {
    const result = await grantFirstSuperAdmin(handle, email)
    console.log(`grant-super-admin: ${result}`)
    if (result !== 'granted') process.exitCode = 1
  } finally {
    await handle.close()
  }
}

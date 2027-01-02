'use client'

import type { AdminUserListItem } from '@marketplace/shared'
import { useMessages } from '../../i18n/client'
import { QUIET_BUTTON } from '../page-header'
import { useRoleLabel } from './use-access'

/* Precision users ledger: renders desktop table rows and mobile stacked cards
   with role, plan, verification state, and ISO join date in tabular mono. */
export function UsersTable({
  rows,
  onManage,
}: {
  rows: AdminUserListItem[]
  onManage?: (user: AdminUserListItem) => void
}) {
  const { users: t, access } = useMessages()
  const roleLabel = useRoleLabel()
  if (rows.length === 0) {
    return <p className="py-16 text-center text-sm text-muted-foreground">{t.empty}</p>
  }

  const manageButton = (user: AdminUserListItem) =>
    onManage ? (
      <button
        type="button"
        aria-label={access.manageLabel(user.name)}
        onClick={() => onManage(user)}
        className={QUIET_BUTTON}
      >
        {access.manage}
      </button>
    ) : null

  return (
    <>
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="border-b border-border bg-muted/40 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            <th className="whitespace-nowrap px-5 py-3 font-medium">{t.colUser}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colRole}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colPlan}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colVerified}</th>
            <th className="whitespace-nowrap px-5 py-3 text-right font-medium">{t.colJoined}</th>
            {onManage ? <th aria-label={access.manage} /> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((user) => (
            <tr key={user.id} className="transition-colors hover:bg-muted/35">
              <td className="px-5 py-3">
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium text-foreground">{user.name}</span>
                  <span className="truncate font-mono text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <RoleBadge role={user.role} label={roleLabel(user.role)} />
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <PlanBadge plan={user.plan} label={user.plan === 'pro' ? t.planPro : t.planFree} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${user.emailVerified ? 'bg-accent' : 'bg-muted-foreground/45'}`}
                  />
                  {user.emailVerified ? t.verifiedYes : t.verifiedNo}
                </span>
              </td>
              <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-xs tabular-nums text-muted-foreground">
                {user.createdAt.slice(0, 10)}
              </td>
              {onManage ? <td className="px-4 py-3 text-right">{manageButton(user)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-y divide-border md:hidden">
        {rows.map((user) => (
          <li key={user.id} className="flex flex-col gap-2 px-4 py-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
                <span className="truncate font-mono text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                {user.createdAt.slice(0, 10)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <RoleBadge role={user.role} label={roleLabel(user.role)} />
              <PlanBadge plan={user.plan} label={user.plan === 'pro' ? t.planPro : t.planFree} />
              <span className="ml-auto text-xs text-muted-foreground">
                {user.emailVerified ? t.verifiedYes : t.verifiedNo}
              </span>
              {manageButton(user)}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function RoleBadge({ role, label }: { role: AdminUserListItem['role']; label: string }) {
  const tone =
    role === 'admin' || role === 'super_admin'
      ? 'border-foreground/30 bg-foreground/8 text-foreground'
      : role === 'seller'
        ? 'border-accent/40 bg-accent/10 text-accent'
        : 'border-border bg-muted text-muted-foreground'
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${tone}`}
    >
      {label}
    </span>
  )
}

function PlanBadge({ plan, label }: { plan: AdminUserListItem['plan']; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${plan === 'pro' ? 'border-primary/35 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}
    >
      {label}
    </span>
  )
}

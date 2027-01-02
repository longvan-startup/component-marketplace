'use client'

import { type AdminUserListItem, type UserRole, userRoleSchema } from '@marketplace/shared'
import { INPUT_CLASSES } from '@marketplace/web-kit/ui/input'
import { useRef, useState } from 'react'
import { AdminRequestError } from '../../features/admin/admin-source'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { DialogShell } from '../control-room/dialog-shell'
import { INK_BUTTON, QUIET_BUTTON } from '../page-header'
import { Segmented } from '../segmented'
import { useAccess, useRoleLabel } from './use-access'

type Action = 'role' | 'grant' | 'revoke'

/* One change to one account: what to do, why, then confirm. */
export function ManageDialog({
  user,
  onClose,
  onSaved,
}: {
  user: AdminUserListItem
  onClose: () => void
  onSaved: () => void
}) {
  const t = useMessages().access
  const roleLabel = useRoleLabel()
  const { source, userId, may } = useAccess()
  const { announce } = useAdminData()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const own = user.id === userId

  const actions: { value: Action; label: string }[] = []
  if (may('users.setRole') && !own) actions.push({ value: 'role', label: t.actionRole })
  if (may('membership.grant')) {
    actions.push(
      user.plan === 'pro'
        ? { value: 'revoke', label: t.actionRevoke }
        : { value: 'grant', label: t.actionGrant },
    )
  }

  const [action, setAction] = useState<Action>(actions[0]?.value ?? 'grant')
  const [role, setRole] = useState<UserRole>(user.role)
  const [interval, setInterval] = useState<'month' | 'year'>('month')
  const [reason, setReason] = useState('')
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const ready = reason.trim().length >= 3 && !(action === 'role' && role === user.role)

  const explain = (error: unknown) => {
    const code = error instanceof AdminRequestError ? error.code : undefined
    if (code === 'ALREADY_PRO') return t.errorAlreadyPro
    if (code === 'NO_MANUAL_GRANT') return t.errorNoGrant
    if (code === 'FORBIDDEN') return t.errorForbidden
    return t.errorGeneric
  }

  const confirm = async () => {
    setSending(true)
    setProblem(null)
    try {
      const why = reason.trim()
      if (action === 'role') await source.setRole(user.id, { role, reason: why })
      else if (action === 'grant') await source.grantPro(user.id, { interval, reason: why })
      else await source.revokePro(user.id, why)
      announce(t.saved)
      onSaved()
      dialogRef.current?.close()
    } catch (error) {
      setProblem(explain(error))
      setSending(false)
    }
  }

  return (
    <DialogShell
      dialogRef={dialogRef}
      title={user.name}
      onClose={onClose}
      actions={
        <>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={`${QUIET_BUTTON} min-h-10!`}
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={!ready || sending}
            className={`${INK_BUTTON} disabled:opacity-60`}
          >
            {sending ? t.saving : t.confirm}
          </button>
        </>
      }
    >
      <p className="break-all text-sm text-muted-foreground">{user.email}</p>
      {own ? <p className="text-sm text-muted-foreground">{t.ownRole}</p> : null}
      {actions.length > 1 ? (
        <Segmented
          label={t.actionLabel}
          size="sm"
          value={action}
          onChange={setAction}
          options={actions}
        />
      ) : null}
      {action === 'role' ? (
        <label className="flex flex-col gap-1.5 text-sm">
          {t.newRole}
          <select
            value={role}
            onChange={(event) => setRole(userRoleSchema.parse(event.target.value))}
            className={`${INPUT_CLASSES} h-10 rounded-md! text-sm`}
          >
            {userRoleSchema.options.map((option) => (
              <option key={option} value={option}>
                {roleLabel(option)}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {action === 'grant' ? (
        <Segmented
          label={t.interval}
          size="sm"
          value={interval}
          onChange={setInterval}
          options={[
            { value: 'month', label: t.month },
            { value: 'year', label: t.year },
          ]}
        />
      ) : null}
      {action === 'revoke' ? <p className="text-sm text-muted-foreground">{t.revokeNote}</p> : null}
      <label className="flex flex-col gap-1.5 text-sm">
        {t.reason}
        <input
          value={reason}
          maxLength={500}
          onChange={(event) => setReason(event.target.value)}
          className={`${INPUT_CLASSES} h-10 rounded-md! text-sm`}
        />
      </label>
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      ) : null}
    </DialogShell>
  )
}

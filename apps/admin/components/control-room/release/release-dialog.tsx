'use client'

import type { ControlRoomTarget } from '@marketplace/shared'
import { useRef, useState } from 'react'
import type { ControlRoomProblem } from '../../../features/control-room/control-room-source'
import { shortSha } from '../../../features/control-room/release-state'
import { useMessages } from '../../../i18n/client'
import { INK_BUTTON, QUIET_BUTTON } from '../../page-header'
import { DialogShell } from '../dialog-shell'

/* The last look before production: what goes up, its database changes, and that
   a person still has to approve it. */
export function ReleaseDialog({
  data,
  onClose,
  onConfirm,
}: {
  data: ControlRoomTarget
  onClose: () => void
  /** Resolves to null when accepted, or to why the release was refused. */
  onConfirm: () => Promise<ControlRoomProblem | null>
}) {
  const t = useMessages().controlRoom
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<ControlRoomProblem | null>(null)
  const { pending, candidate } = data
  const sha = candidate ? shortSha(candidate.sha) : ''

  const confirm = async () => {
    setSending(true)
    setProblem(null)
    const refused = await onConfirm()
    if (refused === null) {
      dialogRef.current?.close()
      return
    }
    setSending(false)
    setProblem(refused)
  }

  return (
    <DialogShell
      dialogRef={dialogRef}
      title={t.confirmTitle(t.targets[data.target])}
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
            disabled={sending}
            className={`${INK_BUTTON} disabled:opacity-60`}
          >
            {sending ? t.requested : data.retryRunId ? t.retry : t.release}
          </button>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">
        {pending.total > 0 ? t.confirmBody(pending.total, sha) : t.confirmFirst(sha)}
      </p>
      {data.retryRunId ? <p className="text-sm text-danger">{t.confirmRetry}</p> : null}
      {pending.migrations.length > 0 ? (
        <div className="rounded-xl bg-muted px-3 py-2.5 text-sm">
          <p>{t.migrations(pending.migrations.length)}</p>
          <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
            {pending.migrations.join(', ')}
          </p>
        </div>
      ) : null}
      <p className="text-sm text-muted-foreground">{t.confirmApproval}</p>
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {t.problems[problem]}
        </p>
      ) : null}
    </DialogShell>
  )
}

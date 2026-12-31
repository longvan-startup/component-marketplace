'use client'

import type { ApprovalResponse } from '@marketplace/shared'
import { useEffect, useRef, useState } from 'react'
import {
  ControlRoomError,
  type ControlRoomProblem,
  type ControlRoomSource,
} from '../../features/control-room/control-room-source'
import { useMessages } from '../../i18n/client'
import { INK_BUTTON, QUIET_BUTTON } from '../page-header'
import { DialogShell } from './dialog-shell'

/** A run that waits for a person, as the dialog names it. */
export interface WaitingRun {
  id: number
  url: string
  /** What is approved, like "Release Web and API". */
  name: string
  detail: string
  database: boolean
}

/* The approval GitHub asks for, given here. Whoever may not give it sees who can. */
export function ApprovalDialog({
  run,
  source,
  onClose,
  onApprove,
}: {
  run: WaitingRun
  source: ControlRoomSource
  onClose: () => void
  /** Resolves to null when approved, or to why it was refused. */
  onApprove: () => Promise<ControlRoomProblem | null>
}) {
  const messages = useMessages()
  const t = messages.controlRoomActions.approval
  const problems = messages.controlRoom.problems
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [approval, setApproval] = useState<ApprovalResponse | null>(null)
  const [problem, setProblem] = useState<ControlRoomProblem | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let current = true
    source.approval(run.id).then(
      (next) => current && setApproval(next),
      (error) => {
        if (current) setProblem(error instanceof ControlRoomError ? error.problem : 'unavailable')
      },
    )
    return () => {
      current = false
    }
  }, [source, run.id])

  const approve = async () => {
    setSending(true)
    setProblem(null)
    const refused = await onApprove()
    if (refused === null) {
      dialogRef.current?.close()
      return
    }
    setSending(false)
    setProblem(refused)
  }

  const allowed = approval?.status === 'allowed'
  return (
    <DialogShell
      dialogRef={dialogRef}
      title={t.title(run.name)}
      onClose={onClose}
      actions={
        <>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={`${QUIET_BUTTON} min-h-10!`}
          >
            {messages.controlRoom.cancel}
          </button>
          <a
            href={run.url}
            target="_blank"
            rel="noreferrer"
            className={approval && !allowed ? INK_BUTTON : `${QUIET_BUTTON} min-h-10!`}
          >
            {t.openGitHub}
          </a>
          {approval && !allowed ? null : (
            <button
              type="button"
              onClick={() => void approve()}
              disabled={!allowed || sending}
              className={`${INK_BUTTON} disabled:opacity-60`}
            >
              {sending ? t.sending : t.confirm}
            </button>
          )}
        </>
      }
    >
      <p className="rounded-xl bg-muted px-3 py-2.5 text-sm">{run.detail}</p>
      <p className="text-sm text-muted-foreground">{run.database ? t.database : t.release}</p>
      <div role="status" className="text-sm empty:hidden">
        {!approval && !problem ? <p className="text-muted-foreground">{t.checking}</p> : null}
        {approval?.status === 'not-reviewer' ? (
          <p>{t.notReviewer(approval.reviewers.join(', '))}</p>
        ) : null}
        {approval?.status === 'not-set-up' ? <p>{t.notSetUp}</p> : null}
      </div>
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {problems[problem]}
        </p>
      ) : null}
    </DialogShell>
  )
}

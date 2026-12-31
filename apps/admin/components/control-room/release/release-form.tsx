'use client'

import type { ControlRoomTarget } from '@marketplace/shared'
import { useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../../admin-data'
import { TEXT_LINK } from '../pending-changes'

/* The four boxes of release.yml. The release button fills them in by itself; they are
   here to check, or to start the same release by hand on GitHub. */
export function ReleaseForm({
  data,
  repositoryUrl,
}: {
  data: ControlRoomTarget
  repositoryUrl: string
}) {
  const t = useMessages().controlRoom.form
  const { target, candidate, retryRunId } = data
  if (!candidate) return null
  const boxes = [
    { name: 'target', value: target },
    { name: 'target_sha', value: candidate.sha },
    { name: 'vercel_deployment_id', value: candidate.deploymentId },
    { name: 'retry_failed_run_id', value: retryRunId ? String(retryRunId) : '' },
  ]
  return (
    <section className="mt-5 border-t border-border/70 pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-sm font-semibold text-foreground">{t.title}</h3>
        <a
          href={`${repositoryUrl}/actions/workflows/release.yml`}
          target="_blank"
          rel="noreferrer"
          className={`text-xs text-muted-foreground ${TEXT_LINK}`}
        >
          {t.openForm}
        </a>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">{t.note}</p>
      <dl className="mt-2 flex flex-col">
        {boxes.map(({ name, value }) => (
          <div key={name} className="flex min-h-11 items-center gap-3">
            <div className="min-w-0 flex-1">
              <dt className="text-xs text-muted-foreground">{name}</dt>
              <dd
                title={value || undefined}
                className={`truncate text-foreground ${value ? 'font-mono text-xs' : 'text-xs'}`}
              >
                {value || t.empty}
              </dd>
            </div>
            {value ? <CopyButton name={name} value={value} /> : null}
          </div>
        ))}
      </dl>
    </section>
  )
}

function CopyButton({ name, value }: { name: string; value: string }) {
  const t = useMessages().controlRoom.form
  const { announce } = useAdminData()
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      aria-label={t.copyName(name)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
        } catch {
          announce(t.copyFailed)
          return
        }
        setCopied(true)
        announce(t.copiedName(name))
      }}
      onBlur={() => setCopied(false)}
      className="min-h-9 shrink-0 rounded-full border border-border px-3 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
    >
      {copied ? t.copied : t.copy}
    </button>
  )
}

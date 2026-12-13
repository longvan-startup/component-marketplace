'use client'

/**
 * The copyable commands on /guides. They are built in the browser, because the
 * API base is the same-origin `/api` path and a terminal needs the full origin.
 * Until then the block keeps its height with an ellipsis, so nothing jumps.
 */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  browserApiUrl,
  freeInstallCommand,
  proInstallCommand,
  proRegistryConfig,
  TOKEN_VARIABLE,
} from '../../features/catalog/registry-install-command'
import { useMessages } from '../../i18n/client'
import { CommandBlock } from '../catalog/popup/install-command'
import { DOC_LINK_CLASS } from './doc-page'

/* Real catalog entries: one Free and one Pro example. */
const FREE_EXAMPLE = { slug: 'image-accordion', latestVersion: '1.0.0' }
const PRO_EXAMPLE = 'glass-bubble'

function useApiUrl(): string {
  const [apiUrl, setApiUrl] = useState('')
  useEffect(() => setApiUrl(browserApiUrl(window.location.origin)), [])
  return apiUrl
}

export function FreeGuideCommand() {
  const m = useMessages().guides
  const apiUrl = useApiUrl()
  const value = apiUrl ? freeInstallCommand({ apiUrl, ...FREE_EXAMPLE }) : '…'
  return <CommandBlock label={m.copyCommand} value={value} />
}

function Step({ n, text, children }: { n: number; text: string; children?: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border font-mono text-xs text-foreground">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p>{text}</p>
        {children}
      </div>
    </li>
  )
}

export function ProGuideSteps() {
  const m = useMessages().guides
  const apiUrl = useApiUrl()
  return (
    <ol className="flex flex-col gap-6">
      <Step n={1} text={m.proSteps.token}>
        <Link href="/account/security" className={DOC_LINK_CLASS}>
          {m.tokenLink}
        </Link>
      </Step>
      <Step n={2} text={m.proSteps.env}>
        <CommandBlock label={m.copyEnv} value={`${TOKEN_VARIABLE}=cmp_pat_...`} />
      </Step>
      <Step n={3} text={m.proSteps.config}>
        <CommandBlock label={m.copyConfig} value={apiUrl ? proRegistryConfig(apiUrl) : '…'} />
      </Step>
      <Step n={4} text={m.proSteps.add}>
        <CommandBlock label={m.copyCommand} value={proInstallCommand(PRO_EXAMPLE)} />
      </Step>
    </ol>
  )
}

'use client'

/** First tab of a group: what the component looks like and how to install it. */
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import {
  browserApiUrl,
  CLI_DEFAULT_API_URL,
  freeInstallCommand,
  proInstallCommand,
} from '../../../features/catalog/registry-install-command'
import { useMessages } from '../../../i18n/client'
import { CatalogStage } from '../../catalog/gallery/catalog-stage'
import { COLUMN, GUTTER } from '../hub/community-topbar'

export function ComponentGuidePane({ component }: { component: CatalogItem }) {
  const m = useMessages()
  const hub = m.community.hub
  const [copied, setCopied] = useState(false)
  const summary = m.catalog.componentCopy[component.slug]?.summary ?? component.summary
  const [apiUrl, setApiUrl] = useState(CLI_DEFAULT_API_URL)
  useEffect(() => setApiUrl(browserApiUrl(window.location.origin)), [])
  const command =
    component.accessTier === 'pro'
      ? proInstallCommand(component.slug)
      : freeInstallCommand({ apiUrl, ...component })

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className={`min-h-0 flex-1 overflow-y-auto ${GUTTER}`}>
      <div className={`${COLUMN} flex flex-col gap-5 pb-10 pt-5`}>
        <div className="relative h-56 overflow-hidden rounded-lg border border-border bg-zinc-950 sm:h-72">
          <CatalogStage item={component} inset="flush" />
        </div>
        <p className="text-sm leading-6 text-foreground">{summary}</p>
        <div className="flex items-center gap-3 rounded-lg border border-border py-1.5 pl-3 pr-1.5">
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs leading-8 text-foreground [scrollbar-width:none]">
            {command}
          </code>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className={buttonClasses({ variant: 'ghost', size: 'sm' })}
          >
            {copied ? hub.copied : hub.copy}
          </button>
        </div>
        <Link
          href={`/components?open=${encodeURIComponent(component.slug)}`}
          className={buttonClasses({ variant: 'secondary', className: 'w-fit' })}
        >
          {m.community.openComponent}
        </Link>
      </div>
    </div>
  )
}

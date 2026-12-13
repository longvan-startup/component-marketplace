'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import {
  browserApiUrl,
  freeInstallCommand,
  proInstallCommand,
  proRegistryConfig,
} from '../../../features/catalog/registry-install-command'
import { useMessages } from '../../../i18n/client'
import { DemoCopyButton } from '../demo/demo-guide-content'

export function CommandBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3">
      <div className="flex justify-end">
        <DemoCopyButton label={label} value={value} />
      </div>
      <pre className="mt-2 max-h-64 overflow-auto rounded-card border border-border bg-muted p-4 font-mono text-xs leading-5">
        <code>{value}</code>
      </pre>
    </div>
  )
}

/**
 * One-line shadcn install for the open component. Free: the item URL. Pro: the
 * registry entry with the token variable, then the named command.
 */
export function InstallCommandView({ item, apiUrl }: { item: CatalogItem; apiUrl: string }) {
  const m = useMessages().demo.install
  const pro = item.accessTier === 'pro'

  return (
    <section aria-labelledby="demo-install-title" className="border-t border-border pt-6">
      <h3 id="demo-install-title" className="text-base font-semibold">
        {m.title}
      </h3>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
        {pro ? m.proHint : m.freeHint}
      </p>
      {pro ? (
        <>
          <p className="mt-4 font-mono text-xs text-muted-foreground">{m.configLabel}</p>
          <CommandBlock label={m.copyConfig} value={proRegistryConfig(apiUrl)} />
          <CommandBlock label={m.copyCommand} value={proInstallCommand(item.slug)} />
          <Link
            href="/account/security"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {m.tokenLink}
          </Link>
        </>
      ) : (
        <CommandBlock
          label={m.copyCommand}
          value={freeInstallCommand({
            apiUrl,
            slug: item.slug,
            latestVersion: item.latestVersion,
          })}
        />
      )}
    </section>
  )
}

/**
 * Picks the API URL in the browser, because the same-origin default needs the
 * page origin. Hidden when the catalog runs on mock data: no API serves the
 * item then.
 */
export function InstallCommand({ item, sourceMode }: { item: CatalogItem; sourceMode: ApiMode }) {
  const [apiUrl, setApiUrl] = useState('')
  useEffect(() => setApiUrl(browserApiUrl(window.location.origin)), [])

  if (sourceMode !== 'live' || !apiUrl) return null
  return <InstallCommandView item={item} apiUrl={apiUrl} />
}

'use client'

import type { RegistryResponse } from '@marketplace/shared'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getCatalogRegistryRelease } from '../../../features/catalog/catalog-registry-release'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { DemoCopyButton } from './demo-guide-content'

type RegistryRelease = RegistryResponse['item']
type SourceStatus =
  'loading' | 'ready' | 'unavailable' | 'mock' | 'unauthenticated' | 'membership-required'

/** The API refused a Pro source: say why and point to the step that fixes it. */
export function RestrictedNotice({
  reason,
}: {
  reason: 'unauthenticated' | 'membership-required'
}) {
  const m = useMessages().demo.source
  const signIn = reason === 'unauthenticated'
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <p role="status" className="max-w-2xl text-sm leading-6 text-muted-foreground">
        {signIn ? m.restrictedSignIn : m.restrictedMembership}
      </p>
      <Link
        href={signIn ? '/login' : '/pricing'}
        className={buttonClasses({ variant: 'primary', size: 'md', className: 'min-h-11' })}
      >
        {signIn ? m.signIn : m.viewPricing}
      </Link>
    </div>
  )
}

export function DemoSourceFiles({ item, sourceMode }: { item: CatalogItem; sourceMode: ApiMode }) {
  const m = useMessages().demo.source
  const [release, setRelease] = useState<RegistryRelease | null>(null)
  const [status, setStatus] = useState<SourceStatus>(sourceMode === 'mock' ? 'mock' : 'loading')
  const [selectedPath, setSelectedPath] = useState('')
  const requestId = useRef(0)

  const loadRelease = useCallback(async () => {
    const currentRequest = ++requestId.current
    setRelease(null)
    setStatus(sourceMode === 'mock' ? 'mock' : 'loading')
    const result = await getCatalogRegistryRelease(item, sourceMode)
    if (requestId.current !== currentRequest) return
    if (result.status === 'ready') setRelease(result.release)
    setStatus(result.status)
  }, [item, sourceMode])

  useEffect(() => {
    void loadRelease()
    return () => {
      requestId.current += 1
    }
  }, [loadRelease])

  const selectedFile =
    release?.files.find((file) => file.path === selectedPath) ??
    release?.files.find((file) => file.path.endsWith('.tsx')) ??
    release?.files[0]

  return (
    <section aria-labelledby="demo-source-title" className="border-t border-border pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="demo-source-title" className="text-base font-semibold">
            {m.title}
          </h3>
          {release ? (
            <p className="mt-1 text-xs text-muted-foreground">{m.version(release.version)}</p>
          ) : null}
        </div>
        {selectedFile ? (
          <DemoCopyButton label={m.copy(selectedFile.path)} value={selectedFile.content} />
        ) : null}
      </div>

      {status === 'loading' ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {m.loading}
        </p>
      ) : status === 'mock' ? (
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{m.mockMode}</p>
      ) : status === 'unauthenticated' || status === 'membership-required' ? (
        <RestrictedNotice reason={status} />
      ) : status === 'unavailable' ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="max-w-2xl text-sm leading-6 text-muted-foreground">
            {m.failed}
          </p>
          <button
            type="button"
            onClick={() => void loadRelease()}
            className="min-h-11 rounded-badge px-3 text-sm font-medium text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {m.reload}
          </button>
        </div>
      ) : selectedFile ? (
        <>
          <fieldset className="mt-4 flex flex-wrap gap-2">
            <legend className="sr-only">{m.chooseFile}</legend>
            {release?.files.map((file) => (
              <button
                key={file.path}
                type="button"
                aria-pressed={selectedFile.path === file.path}
                onClick={() => setSelectedPath(file.path)}
                className={`min-h-11 max-w-full break-all rounded-badge border px-3 text-xs font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selectedFile.path === file.path
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                {file.path}
              </button>
            ))}
          </fieldset>
          <pre className="mt-3 max-h-[32rem] overflow-auto rounded-card border border-border bg-muted p-4 font-mono text-xs leading-5">
            <code>{selectedFile.content}</code>
          </pre>
        </>
      ) : null}
    </section>
  )
}

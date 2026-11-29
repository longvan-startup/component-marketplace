'use client'

import { useState } from 'react'
import type { DemoGuide } from '../../../features/demo/demo-manifest'
import { useMessages } from '../../../i18n/client'

export function DemoCopyButton({ label, value }: { label: string; value: string }) {
  const [status, setStatus] = useCopyStatus()
  const m = useMessages().demo.guide

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(value)
          setStatus('copied')
          return
        } catch {
          // Fall back when clipboard permission is unavailable.
        }
      }

      const textarea = document.createElement('textarea')
      const activeElement = document.activeElement as HTMLElement | null
      textarea.value = value
      textarea.setAttribute('readonly', '')
      textarea.setAttribute('aria-hidden', 'true')
      textarea.style.position = 'fixed'
      textarea.style.left = '-9999px'
      let copied = false
      try {
        document.body.append(textarea)
        textarea.select()
        copied = document.execCommand('copy')
      } finally {
        textarea.remove()
        activeElement?.focus({ preventScroll: true })
      }
      if (!copied) throw new Error('Clipboard unavailable')
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 items-center justify-center rounded-badge border border-border bg-card px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span aria-live="polite">
        {status === 'copied' ? m.copied : status === 'failed' ? m.copyFailed : label}
      </span>
    </button>
  )
}

function useCopyStatus() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  return [status, setStatus] as const
}

export function DemoGuideContent({ guide }: { guide: DemoGuide }) {
  const m = useMessages().demo.guide
  return (
    <div className="flex flex-col gap-7">
      <section aria-labelledby="demo-requirements-title">
        <h3 id="demo-requirements-title" className="text-base font-semibold">
          {m.requirements}
        </h3>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-6 text-muted-foreground">
          {guide.requirements.map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="demo-install-title">
        <h3 id="demo-install-title" className="text-base font-semibold">
          {m.install}
        </h3>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{guide.install}</p>
      </section>

      <section aria-labelledby="demo-usage-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="demo-usage-title" className="text-base font-semibold">
            {m.usage}
          </h3>
          <DemoCopyButton label={m.copyExample} value={guide.usage} />
        </div>
        <pre className="mt-3 max-h-80 overflow-auto rounded-card border border-border bg-muted p-4 font-mono text-xs leading-5">
          <code>{guide.usage}</code>
        </pre>
      </section>

      {guide.props.length > 0 ? (
        <section aria-labelledby="demo-props-title">
          <h3 id="demo-props-title" className="text-base font-semibold">
            Props
          </h3>
          <div className="mt-3 overflow-x-auto rounded-card border border-border">
            <table className="w-full table-fixed border-collapse text-left text-xs">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="w-[18%] p-2 font-medium sm:p-3">Prop</th>
                  <th className="w-[24%] p-2 font-medium sm:p-3">{m.type}</th>
                  <th className="w-[18%] p-2 font-medium sm:p-3">{m.defaultValue}</th>
                  <th className="p-2 font-medium sm:p-3">{m.description}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {guide.props.map((prop) => (
                  <tr key={prop.name} className="align-top">
                    <th className="break-words p-2 font-mono font-medium sm:p-3" scope="row">
                      {prop.name}
                    </th>
                    <td className="break-all p-2 font-mono text-muted-foreground sm:p-3">
                      {prop.type}
                    </td>
                    <td className="break-words p-2 text-muted-foreground sm:p-3">
                      {prop.defaultValue ?? m.noDefault}
                    </td>
                    <td className="break-words p-2 leading-5 text-muted-foreground sm:p-3">
                      {prop.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {guide.behavior.length > 0 ? (
        <section aria-labelledby="demo-behavior-title">
          <h3 id="demo-behavior-title" className="text-base font-semibold">
            {m.behavior}
          </h3>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-6 text-muted-foreground">
            {guide.behavior.map((behavior) => (
              <li key={behavior}>{behavior}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="demo-license-title">
        <h3 id="demo-license-title" className="text-base font-semibold">
          {m.license}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">{guide.license}</p>
      </section>
    </div>
  )
}

'use client'

import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { INPUT_CLASSES } from '@marketplace/web-kit/ui/input'
import { useState } from 'react'
import { useMessages } from '../../../i18n/client'

/**
 * Shows a new token in full, once. The parent drops it when the user says they
 * saved it, so it never outlives this panel.
 * @param token The plain token returned by the create call.
 * @param onDone Called when the user confirms they saved the token.
 */
export function TokenReveal({ token, onDone }: { token: string; onDone: () => void }) {
  const m = useMessages().tokens
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copyToken() {
    try {
      await navigator.clipboard.writeText(token)
      setCopy('copied')
    } catch {
      setCopy('failed')
    }
  }

  return (
    <section aria-labelledby="token-reveal-title" className="flex flex-col gap-3">
      <h3 id="token-reveal-title" className="text-base font-semibold">
        {m.createdTitle}
      </h3>
      <AuthStatusBanner variant="success">{m.createdNote}</AuthStatusBanner>
      <label className="text-sm font-medium" htmlFor="token-reveal-value">
        {m.tokenLabel}
      </label>
      <input
        id="token-reveal-value"
        readOnly
        value={token}
        onFocus={(event) => event.currentTarget.select()}
        className={`${INPUT_CLASSES} font-mono text-sm`}
      />
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" className="min-h-11" onClick={() => void copyToken()}>
          <span aria-live="polite">
            {copy === 'copied' ? m.copied : copy === 'failed' ? m.copyFailed : m.copy}
          </span>
        </Button>
        <Button className="min-h-11" onClick={onDone}>
          {m.saved}
        </Button>
      </div>
    </section>
  )
}

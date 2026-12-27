'use client'

import type { PatItem } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { useState } from 'react'
import { type TokenSource, tokenState } from '../../../features/tokens/token-source'
import { useMessages } from '../../../i18n/client'

/**
 * The user's tokens, newest first, each with a two-step revoke.
 * @param items Tokens to list, as the API returned them.
 * @param source Where a token is revoked.
 * @param onRevoked Receives the token as the API returned it after revoking.
 */
export function TokenList({
  items,
  source,
  onRevoked,
}: {
  items: PatItem[]
  source: TokenSource
  onRevoked: (item: PatItem) => void
}) {
  const m = useMessages().tokens
  const locale = useLocale()
  const [asking, setAsking] = useState<string | null>(null)
  const [revoking, setRevoking] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const now = new Date()
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'medium' })
  const statusLabel = { active: m.statusActive, revoked: m.statusRevoked, expired: m.statusExpired }

  async function revoke(id: string) {
    setFailed(false)
    setRevoking(id)
    try {
      onRevoked(await source.revoke(id))
      setAsking(null)
    } catch {
      setFailed(true)
    } finally {
      setRevoking(null)
    }
  }

  if (items.length === 0) return <p className="text-sm text-muted-foreground">{m.empty}</p>

  return (
    <div className="flex flex-col gap-3">
      {failed ? <AuthStatusBanner variant="error">{m.revokeFailed}</AuthStatusBanner> : null}
      <ul className="divide-y divide-border rounded-card border border-border">
        {items.map((item) => {
          const state = tokenState(item, now)
          return (
            <li key={item.id} className="flex flex-col gap-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{item.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {item.tokenPrefix}…
                  </p>
                </div>
                <span
                  className={`rounded-badge border px-2.5 py-1 text-xs font-medium ${
                    state === 'active'
                      ? 'border-accent text-foreground'
                      : 'border-border text-muted-foreground'
                  }`}
                >
                  {statusLabel[state]}
                </span>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">
                {m.createdOn(day(item.createdAt))} ·{' '}
                {item.expiresAt ? m.expiresOn(day(item.expiresAt)) : m.noExpiry} ·{' '}
                {item.lastUsedAt ? m.lastUsed(day(item.lastUsedAt)) : m.neverUsed}
              </p>
              {state === 'revoked' ? null : asking === item.id ? (
                <div className="flex flex-col items-start gap-3">
                  <p className="text-sm font-medium">{m.revokeAsk(item.name)}</p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="danger"
                      className="min-h-11"
                      loading={revoking === item.id}
                      onClick={() => void revoke(item.id)}
                    >
                      {m.revokeConfirm}
                    </Button>
                    <Button
                      variant="secondary"
                      className="min-h-11"
                      disabled={revoking === item.id}
                      onClick={() => setAsking(null)}
                    >
                      {m.cancel}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="secondary"
                  className="min-h-11 w-fit"
                  aria-label={m.revoke(item.name)}
                  onClick={() => setAsking(item.id)}
                >
                  {m.revokeLabel}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

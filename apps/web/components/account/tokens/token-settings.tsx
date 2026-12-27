'use client'

import type { PatItem } from '@marketplace/shared'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { Button } from '@marketplace/web-kit/ui/button'
import { Card } from '@marketplace/web-kit/ui/card'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { getTokenSource } from '../../../features/tokens/token-source'
import { useMessages } from '../../../i18n/client'
import { IconCode } from '../account-icons'
import { SectionHeading } from '../section-heading'
import { TokenCreateForm } from './token-create-form'
import { TokenList } from './token-list'
import { TokenReveal } from './token-reveal'

type Load = 'loading' | 'ready' | 'failed'

/**
 * The tokens card of the security page: list, create, revoke. It renders
 * nothing until someone is signed in, and forgets a new token the moment the
 * session ends.
 * @param apiMode Selects the live or the in-memory token source.
 */
export function TokenSettings({ apiMode }: { apiMode: ApiMode }) {
  const m = useMessages().tokens
  const { status } = useNavSession()
  const source = useMemo(() => getTokenSource(apiMode), [apiMode])
  const [items, setItems] = useState<PatItem[]>([])
  const [load, setLoad] = useState<Load>('loading')
  const [plainToken, setPlainToken] = useState<string | null>(null)
  const signedIn = status === 'authenticated'

  const loadItems = useCallback(async () => {
    setLoad('loading')
    try {
      setItems(await source.list())
      setLoad('ready')
    } catch {
      setLoad('failed')
    }
  }, [source])

  useEffect(() => {
    if (signedIn) void loadItems()
    else setPlainToken(null)
  }, [signedIn, loadItems])

  if (!signedIn) return null

  return (
    <Card className="scroll-mt-24 p-5 sm:p-6" id="tokens">
      <section aria-labelledby="tokens-heading" className="flex flex-col gap-5">
        <SectionHeading id="tokens-heading" icon={<IconCode />} title={m.title} note={m.note} />

        {plainToken ? (
          <TokenReveal token={plainToken} onDone={() => setPlainToken(null)} />
        ) : (
          <TokenCreateForm
            source={source}
            onCreated={({ item, token }) => {
              setItems((current) => [item, ...current])
              setPlainToken(token)
            }}
          />
        )}

        <div className="flex flex-col gap-3 border-t border-border pt-5">
          <h3 className="text-base font-semibold">{m.listTitle}</h3>
          {load === 'loading' ? (
            <p role="status" className="text-sm text-muted-foreground">
              {m.loading}
            </p>
          ) : load === 'failed' ? (
            <div className="flex flex-col items-start gap-3">
              <AuthStatusBanner variant="error">{m.loadFailed}</AuthStatusBanner>
              <Button variant="secondary" className="min-h-11" onClick={() => void loadItems()}>
                {m.retry}
              </Button>
            </div>
          ) : (
            <TokenList
              items={items}
              source={source}
              onRevoked={(revoked) =>
                setItems((current) => current.map((it) => (it.id === revoked.id ? revoked : it)))
              }
            />
          )}
        </div>
      </section>
    </Card>
  )
}

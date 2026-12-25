/** The tokens card: create, reveal once, list, revoke. A new token is dropped with the page. */
import type { PatItem } from '@marketplace/shared'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { createDemoTokenSource, createHttpTokenSource } from '../../../data/account/token-source'
import { tokens } from '../../../i18n/account/tokens'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Card } from '../../../ui/controls/card'
import { StatusBanner } from '../../../ui/controls/status-banner'
import { Text } from '../../../ui/typography/text'
import { SectionHeading } from '../section-heading'
import { TokenCreateForm } from './token-create-form'
import { TokenList } from './token-list'
import { TokenReveal } from './token-reveal'

export function TokenSettings() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = tokens[locale]
  const { mode, apiBaseUrl } = useSession()
  const source = useMemo(
    () =>
      mode === 'live' ? createHttpTokenSource({ baseUrl: apiBaseUrl }) : createDemoTokenSource(),
    [mode, apiBaseUrl],
  )
  const [items, setItems] = useState<PatItem[]>([])
  const [load, setLoad] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [plainToken, setPlainToken] = useState<string | null>(null)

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
    void loadItems()
  }, [loadItems])

  return (
    <Card style={styles.card}>
      <SectionHeading icon="code" title={m.title} note={m.note} />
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
      <View style={[styles.list, { borderColor: palette.border }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {m.listTitle}
        </Text>
        {load === 'loading' ? (
          <Text style={[styles.text, { color: palette.mutedForeground }]}>{m.loading}</Text>
        ) : load === 'failed' ? (
          <View style={styles.failed}>
            <StatusBanner variant="error">{m.loadFailed}</StatusBanner>
            <Button
              variant="secondary"
              label={m.retry}
              onPress={() => void loadItems()}
              style={styles.tall}
            />
          </View>
        ) : (
          <TokenList
            items={items}
            source={source}
            onRevoked={(revoked) =>
              setItems((current) => current.map((it) => (it.id === revoked.id ? revoked : it)))
            }
          />
        )}
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  card: { gap: 20 },
  list: { gap: 12, borderTopWidth: 1, paddingTop: 20 },
  title: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  text: { fontSize: 14, lineHeight: 20 },
  failed: { alignItems: 'flex-start', gap: 12 },
  tall: { height: 44 },
})

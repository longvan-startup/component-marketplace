/** The user's tokens, newest first. */
import type { PatItem } from '@marketplace/shared'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { TokenSource } from '../../../data/account/token-source'
import { tokens } from '../../../i18n/account/tokens'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { RADII } from '../../../theme/tokens'
import { StatusBanner } from '../../../ui/controls/status-banner'
import { Text } from '../../../ui/typography/text'
import { TokenRow } from './token-row'

export function TokenList({
  items,
  source,
  onRevoked,
}: {
  items: readonly PatItem[]
  source: TokenSource
  onRevoked: (item: PatItem) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = tokens[locale]
  const [asking, setAsking] = useState<string | null>(null)
  const [revoking, setRevoking] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  const revoke = async (id: string) => {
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

  if (items.length === 0) {
    return <Text style={[styles.empty, { color: palette.mutedForeground }]}>{m.empty}</Text>
  }
  const line = { borderColor: palette.border }
  return (
    <View style={styles.block}>
      {failed ? <StatusBanner variant="error">{m.revokeFailed}</StatusBanner> : null}
      <View style={[styles.list, line]}>
        {items.map((item, index) => (
          <View key={item.id} style={index > 0 ? [styles.divided, line] : null}>
            <TokenRow
              item={item}
              asking={asking === item.id}
              revoking={revoking === item.id}
              onAsk={(on) => setAsking(on ? item.id : null)}
              onRevoke={() => void revoke(item.id)}
            />
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  empty: { fontSize: 14, lineHeight: 20 },
  block: { gap: 12 },
  list: { borderRadius: RADII.card, borderWidth: 1 },
  divided: { borderTopWidth: 1 },
})

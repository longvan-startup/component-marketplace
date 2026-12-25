/** One token: name, prefix, state, dates and a two-step revoke. */
import type { PatItem } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { formatDay } from '../../../data/account/format-day'
import { tokenState } from '../../../data/account/token-source'
import { tokens } from '../../../i18n/account/tokens'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { ConfirmButtons } from '../confirm-buttons'

export function TokenRow({
  item,
  asking,
  revoking,
  onAsk,
  onRevoke,
}: {
  item: PatItem
  asking: boolean
  revoking: boolean
  onAsk: (asking: boolean) => void
  onRevoke: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = tokens[locale]
  const state = tokenState(item, new Date())
  const active = state === 'active'
  const status = { active: m.statusActive, revoked: m.statusRevoked, expired: m.statusExpired }
  const muted = { color: palette.mutedForeground }
  const facts = [
    m.createdOn(formatDay(item.createdAt, locale)),
    item.expiresAt ? m.expiresOn(formatDay(item.expiresAt, locale)) : m.noExpiry,
    item.lastUsedAt ? m.lastUsed(formatDay(item.lastUsedAt, locale)) : m.neverUsed,
  ]
  return (
    <View style={styles.row}>
      <View style={styles.head}>
        <View style={styles.words}>
          <Text style={[styles.name, { color: palette.foreground }]}>{item.name}</Text>
          <Text style={[styles.prefix, muted]}>{`${item.tokenPrefix}…`}</Text>
        </View>
        <View style={[styles.badge, { borderColor: active ? palette.accent : palette.border }]}>
          <Text style={[styles.badgeText, active ? { color: palette.foreground } : muted]}>
            {status[state]}
          </Text>
        </View>
      </View>
      <Text style={[styles.facts, muted]}>{facts.join(' · ')}</Text>
      {state === 'revoked' ? null : asking ? (
        <ConfirmButtons
          question={m.revokeAsk(item.name)}
          confirm={m.revokeConfirm}
          cancel={m.cancel}
          busy={revoking}
          onConfirm={onRevoke}
          onCancel={() => onAsk(false)}
        />
      ) : (
        <Button
          variant="secondary"
          label={m.revokeLabel}
          accessibilityLabel={m.revoke(item.name)}
          onPress={() => onAsk(true)}
          style={styles.revoke}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { gap: 12, padding: 16 },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  words: { flex: 1, gap: 2 },
  name: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  prefix: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
  badge: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  facts: { fontSize: 12, lineHeight: 20 },
  revoke: { height: 44, alignSelf: 'flex-start' },
})

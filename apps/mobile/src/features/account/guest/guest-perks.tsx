/** What an account adds, one row each; a row opens the page that explains it. */
import { Pressable, StyleSheet, View } from 'react-native'

import { guest } from '../../../i18n/account/guest'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { Card } from '../../../ui/controls/card'
import { LuvaIcon } from '../../../ui/icons'
import { StrokeIcon } from '../../../ui/stroke-icon'
import { Text } from '../../../ui/typography/text'

export function GuestPerks() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const g = guest[locale]
  const rows = [
    {
      title: g.tokens,
      note: g.tokensNote,
      icon: <StrokeIcon name="key" color={palette.primary} />,
      go: () => nav.open({ name: 'guides' }),
    },
    {
      title: g.community,
      note: g.communityNote,
      icon: <LuvaIcon name="community" color={palette.primary} />,
      go: () => nav.openCommunity(),
    },
    {
      title: g.plan,
      note: g.planNote,
      icon: <StrokeIcon name="card" color={palette.primary} />,
      go: () => nav.open({ name: 'pricing' }),
    },
  ]
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.heading, { color: palette.foreground }]}>
        {g.perksTitle}
      </Text>
      <Card style={styles.card}>
        {rows.map((row, index) => (
          <Pressable
            key={row.title}
            onPress={row.go}
            accessibilityRole="link"
            style={({ pressed }) => [
              styles.row,
              index > 0 && { borderTopWidth: 1, borderTopColor: palette.border },
              pressed && { backgroundColor: palette.muted },
            ]}
          >
            {row.icon}
            <View style={styles.words}>
              <Text style={[styles.title, { color: palette.foreground }]}>{row.title}</Text>
              <Text style={[styles.note, { color: palette.mutedForeground }]}>{row.note}</Text>
            </View>
            <LuvaIcon name="chevron-right" color={palette.mutedForeground} size={16} />
          </Pressable>
        ))}
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  heading: { fontSize: 18, lineHeight: 28, fontWeight: '600' },
  card: { padding: 0, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20 },
  words: { flex: 1, gap: 2 },
  title: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
  note: { fontSize: 14, lineHeight: 20 },
})

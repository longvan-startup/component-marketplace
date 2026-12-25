/** Top of a chat room: its name, its purpose and the way to the forum. */
import { StyleSheet, View } from 'react-native'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, ROSE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from '../parts/hub-icon'
import type { Hub } from '../state/use-hub'

export function Welcome({ hub, room }: { hub: Hub; room: string }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  return (
    <View style={styles.header}>
      <View style={[styles.welcome, { borderBottomColor: alpha(palette.border, 0.75) }]}>
        <View style={[styles.tile, { backgroundColor: alpha(palette.primary, 0.14) }]}>
          <HubIcon name="hash" color={palette.primary} size={24} />
        </View>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {m.hub.welcomeChatTitle(room)}
        </Text>
        <Text style={[styles.lead, { color: palette.mutedForeground }]}>{hub.description}</Text>
        <View style={styles.tip}>
          <Text style={[styles.small, { color: palette.mutedForeground }]}>
            {m.hub.welcomeChatTip}
          </Text>
          <ScalePressable
            onPress={() => (hub.group ? hub.openChannel('help') : hub.openForum('all'))}
            hitSlop={8}
            accessibilityRole="button"
            style={[
              styles.forum,
              { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface },
            ]}
          >
            <HubIcon name="forum" color={palette.foreground} size={13} />
            <Text style={[styles.small, styles.medium, { color: palette.foreground }]}>
              {m.hub.switchToForum}
            </Text>
          </ScalePressable>
        </View>
      </View>
      {hub.chat.loadFailed ? (
        <Text style={[styles.failed, { color: ROSE[500] }]}>{m.loadError}</Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  header: { marginBottom: 8 },
  welcome: { borderBottomWidth: 1, paddingBottom: 20 },
  tile: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderRadius: 16,
  },
  title: { fontSize: 20, lineHeight: 28, fontWeight: '600', letterSpacing: -0.5 },
  lead: { marginTop: 4, fontSize: 14, lineHeight: 24 },
  tip: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 12 },
  small: { fontSize: 12, lineHeight: 16 },
  medium: { fontWeight: '500' },
  forum: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  failed: { marginTop: 12, fontSize: 14, lineHeight: 20 },
})

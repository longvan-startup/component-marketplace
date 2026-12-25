/** Bar over the hub: opens the channel drawer, names the channel, opens the member list. */
import { Pressable, StyleSheet, View } from 'react-native'

import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from '../parts/hub-icon'
import type { Hub } from '../state/use-hub'

export function Topbar({ hub }: { hub: Hub }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const infoOpen = hub.sheet === 'info'
  return (
    <View
      style={[
        styles.bar,
        {
          borderBottomColor: alpha(palette.border, 0.8),
          backgroundColor: alpha(palette.surface, 0.6),
        },
      ]}
    >
      <Pressable
        onPress={() => hub.setSheet('nav')}
        accessibilityRole="button"
        accessibilityLabel={m.openChannels}
        style={({ pressed }) => [styles.menu, pressed && { backgroundColor: palette.muted }]}
      >
        <HubIcon name="menu" color={palette.foreground} size={18} />
      </Pressable>
      <HubIcon
        name={hub.pane === 'chat' || hub.pane === 'guide' ? 'hash' : 'forum'}
        color={palette.primary}
        size={18}
      />
      <Text
        accessibilityRole="header"
        accessibilityHint={hub.description}
        numberOfLines={1}
        style={[styles.title, { color: palette.foreground }]}
      >
        {hub.title}
      </Text>
      {hub.hasMembers ? (
        <Pressable
          onPress={() => hub.setSheet('info')}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={m.toggleInfo}
          accessibilityState={{ expanded: infoOpen }}
          style={[
            styles.info,
            infoOpen
              ? {
                  borderColor: alpha(palette.primary, 0.45),
                  backgroundColor: alpha(palette.primary, 0.14),
                }
              : {
                  borderColor: alpha(palette.border, 0.8),
                  backgroundColor: palette.background,
                },
          ]}
        >
          <HubIcon
            name="info"
            color={infoOpen ? palette.primary : palette.mutedForeground}
            size={17}
          />
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    paddingHorizontal: 12,
  },
  menu: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  title: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', letterSpacing: -0.35 },
  info: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
})

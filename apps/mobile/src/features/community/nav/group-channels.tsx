/** Channels of one component group, in three groups that fold. */
import { type ReactNode, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { HubIcon } from '../parts/hub-icon'
import type { GroupChannel, Hub } from '../state/use-hub'
import { ChannelItem, GroupHeading } from './channel-item'

function Fold({ title, children }: { title: string; children: ReactNode }) {
  const { palette } = useTheme()
  const [open, setOpen] = useState(true)
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(open ? '0deg' : '-90deg', { duration: 150 }) }],
  }))
  return (
    <View>
      <Pressable
        onPress={() => setOpen(!open)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.heading}
      >
        <Animated.View style={turn}>
          <HubIcon name="chevron-down" color={palette.mutedForeground} size={12} />
        </Animated.View>
        <GroupHeading title={title} />
      </Pressable>
      {open ? <View style={styles.items}>{children}</View> : null}
    </View>
  )
}

export function GroupChannels({ hub }: { hub: Hub }) {
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const item = (channel: GroupChannel, icon: 'hash' | 'forum') => (
    <ChannelItem
      compact
      key={channel}
      icon={icon}
      label={m.compChannels[channel]}
      active={hub.channel === channel}
      onPress={() => hub.openChannel(channel)}
    />
  )
  return (
    <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
      <Fold title={m.compInfoGroup}>{item('guide', 'hash')}</Fold>
      <Fold title={m.compSupportGroup}>
        {(['help', 'showcase', 'ideas'] as const).map((channel) => item(channel, 'forum'))}
      </Fold>
      <Fold title={m.compChatGroup}>{item('chat', 'hash')}</Fold>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  list: { gap: 20, paddingHorizontal: 10, paddingVertical: 14 },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingBottom: 6,
  },
  items: { gap: 2 },
})

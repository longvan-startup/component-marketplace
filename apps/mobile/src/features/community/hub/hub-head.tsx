/**
 * Title of the open place. It scrolls away with the list. At home the title itself
 * opens the menu; inside a group a back link and the group's tabs take its place.
 */
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { catalogCopy } from '../../../i18n/catalog/catalog'
import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { IconButton } from '../../../ui/controls/icon-button'
import { Text } from '../../../ui/typography/text'
import { JoinButton } from '../parts/actions'
import { HubIcon } from '../parts/hub-icon'
import { useCommunity } from '../state/community-context'
import { GROUP_CHANNELS, type Hub } from '../state/use-hub'
import { BackLink } from '../thread/back-link'
import { TextTabs } from './text-tabs'

/** `children` sit at the end of the title row. */
export function HubHead({ hub, children }: { hub: Hub; children?: ReactNode }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const { joined, toggleJoin } = useCommunity()
  const { group } = hub
  const title = [styles.title, { color: palette.foreground }]

  if (group) {
    return (
      <View>
        <View style={[styles.row, styles.top]}>
          <BackLink label={catalogCopy[locale].categories[group.category]} onPress={hub.goBack} />
          <IconButton label={m.members} onPress={() => hub.setSheet('members')}>
            <HubIcon name="people" color={palette.foreground} size={21} />
          </IconButton>
        </View>
        <View style={styles.row}>
          <View style={styles.name}>
            <Text accessibilityRole="header" numberOfLines={1} style={[title, styles.group]}>
              {group.name}
            </Text>
            {group.accessTier === 'pro' ? (
              <Text style={[styles.pro, { color: palette.primary }]}>Pro</Text>
            ) : null}
          </View>
          <JoinButton joined={joined.includes(group.slug)} onPress={() => toggleJoin(group.slug)} />
        </View>
        <TextTabs
          label={group.name}
          items={GROUP_CHANNELS.map((id) => ({ id, label: m.groupTabs[id] }))}
          value={hub.channel}
          onSelect={hub.openChannel}
        />
      </View>
    )
  }
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => hub.setSheet('places')}
        accessibilityRole="button"
        accessibilityLabel={`${hub.title}. ${m.openMenu}`}
        style={styles.places}
      >
        <Text accessibilityRole="header" numberOfLines={1} style={title}>
          {hub.title}
        </Text>
        <HubIcon name="chevron-down" color={palette.mutedForeground} size={18} />
      </Pressable>
      {children ? <View style={styles.tools}>{children}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  top: { justifyContent: 'space-between' },
  name: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  group: { fontSize: 22, lineHeight: 30 },
  places: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flexShrink: 1, fontSize: 26, lineHeight: 34, fontWeight: '700', letterSpacing: -0.6 },
  pro: { fontSize: 15, lineHeight: 22, fontWeight: '500', letterSpacing: 0 },
  /* the icons are smaller than their touch area, this puts them on the page edge */
  tools: { flexDirection: 'row', marginRight: -11 },
})

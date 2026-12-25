/** The left drawer: the group rail beside the channels of the open group. */
import type { CatalogComponent } from '@marketplace/shared'
import { Pressable, StyleSheet, View } from 'react-native'

import { catalogCopy } from '../../../i18n/catalog/catalog'
import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { SideSheet } from '../hub/side-sheet'
import { HubIcon } from '../parts/hub-icon'
import { RoleMark } from '../parts/tag'
import type { Hub } from '../state/use-hub'
import { GroupChannels } from './group-channels'
import { GroupRail } from './group-rail'
import { HomeChannels } from './home-channels'

export function NavDrawer({ items, hub }: { items: readonly CatalogComponent[]; hub: Hub }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const group = hub.exploring ? null : hub.group
  const close = () => hub.setSheet(null)
  return (
    <SideSheet side="left" closeLabel={m.closeChannels} onClose={close}>
      <View style={styles.pair}>
        <GroupRail items={items} hub={hub} />
        <View
          accessibilityLabel={m.workspaceTag}
          style={[styles.channels, { backgroundColor: alpha(palette.muted, 0.35) }]}
        >
          <View style={[styles.head, { borderBottomColor: alpha(palette.border, 0.8) }]}>
            <View style={styles.names}>
              <View style={styles.name}>
                <Text numberOfLines={1} style={[styles.title, { color: palette.foreground }]}>
                  {group ? group.name : m.workspaceTag}
                </Text>
                {group?.accessTier ? <RoleMark label={group.accessTier} /> : null}
              </View>
              {group ? (
                <Text
                  numberOfLines={1}
                  style={[styles.subtitle, { color: palette.mutedForeground }]}
                >
                  {catalogCopy[locale].categories[group.category]} · v{group.latestVersion}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={close}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={m.closeChannels}
              style={styles.close}
            >
              <HubIcon name="close" color={palette.mutedForeground} size={18} />
            </Pressable>
          </View>
          {group ? <GroupChannels hub={hub} /> : <HomeChannels hub={hub} />}
        </View>
      </View>
    </SideSheet>
  )
}

const styles = StyleSheet.create({
  pair: { flex: 1, flexDirection: 'row' },
  channels: { flex: 1 },
  head: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderBottomWidth: 1,
    paddingHorizontal: 14,
  },
  names: { flex: 1 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flexShrink: 1, fontSize: 14, lineHeight: 17.5, fontWeight: '600' },
  subtitle: { marginTop: 2, fontSize: 11, lineHeight: 16.5 },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
})

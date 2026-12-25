/** Channel list of the home feed: feed, announcements, resources and the legal links. */
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import type { Route } from '../../../shell/nav/routes'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import type { Hub } from '../state/use-hub'
import { ChannelItem, GroupHeading } from './channel-item'

export function HomeChannels({ hub }: { hub: Hub }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const nav = useNav()
  const go = (route: Route) => {
    hub.setSheet(null)
    nav.open(route)
  }
  const onForum = !hub.exploring && hub.mode === 'forum'
  const news = hub.feed.query.category === 'announcements'
  return (
    <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
      <View style={styles.main}>
        <ChannelItem
          bar
          icon="forum"
          label={m.forumChannel}
          active={onForum && !news}
          onPress={() => hub.openForum('all')}
        />
        <ChannelItem
          bar
          icon="megaphone"
          label={m.announcementsChannel}
          active={onForum && news}
          onPress={() => hub.openForum('announcements')}
        />
      </View>
      <View style={[styles.resources, { borderTopColor: alpha(palette.border, 0.75) }]}>
        <View style={styles.heading}>
          <GroupHeading title={m.resourcesGroup} />
        </View>
        <ChannelItem label={m.resourceGuides} onPress={() => go({ name: 'guides' })} />
        <ChannelItem label={m.resourceFaq} onPress={() => go({ name: 'faq' })} />
        <ChannelItem label={m.resourcePricing} onPress={() => go({ name: 'pricing' })} />
      </View>
      <View style={[styles.foot, { borderTopColor: alpha(palette.border, 0.65) }]}>
        <View style={styles.legal}>
          {(
            [
              ['terms', m.legalTerms],
              ['privacy', m.legalPrivacy],
              ['license', m.legalLicense],
            ] as const
          ).map(([section, label]) => (
            <Pressable
              key={section}
              onPress={() => go({ name: 'legal', section })}
              hitSlop={8}
              accessibilityRole="link"
            >
              <Text style={[styles.small, { color: palette.mutedForeground }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.copyright, { color: palette.mutedForeground }]}>
          © 2026 {m.workspaceName}
        </Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, gap: 20, paddingHorizontal: 10, paddingVertical: 14 },
  main: { gap: 4 },
  resources: { gap: 2, borderTopWidth: 1, paddingTop: 16 },
  heading: { paddingHorizontal: 10, paddingBottom: 6 },
  foot: { marginTop: 'auto', borderTopWidth: 1, paddingHorizontal: 10, paddingTop: 14 },
  legal: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4 },
  small: { fontSize: 11, lineHeight: 20 },
  copyright: { marginTop: 6, fontSize: 10.5, lineHeight: 20, opacity: 0.75 },
})

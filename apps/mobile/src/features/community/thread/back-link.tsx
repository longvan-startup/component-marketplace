/** Link over the thread and composer pages, back to the feed or to a group. */
import { Pressable, StyleSheet } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from '../parts/hub-icon'

export function BackLink({ slug }: { slug?: string | null }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const nav = useNav()
  return (
    <Pressable
      onPress={() => nav.openCommunity(slug ? { slug } : undefined)}
      hitSlop={12}
      accessibilityRole="link"
      style={styles.link}
    >
      <HubIcon name="chevron-left" color={palette.mutedForeground} size={14} />
      <Text style={[styles.text, { color: palette.mutedForeground }]}>
        {slug ? m.hub.backToComponent(slug) : m.backToForum}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  link: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
})

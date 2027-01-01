/** First tab of a group: what the component looks like and how to install it. */
import type { CatalogComponent } from '@marketplace/shared'
import { ScrollView, StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

import { freeCommand, proCommand } from '../../../data/catalog/install-commands'
import { componentText } from '../../../data/web-copy/demo'
import { useClock } from '../../../effects/use-clock'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useChromeScroll } from '../../../shell/chrome-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { Button } from '../../../ui/controls/button'
import { useCopy } from '../../../ui/controls/copy-button'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { WEB_BASE_URL } from '../../../web-url'
import { ComponentPoster } from '../../catalog/posters/component-poster'
import { HubHead } from '../hub/hub-head'
import type { Hub } from '../state/use-hub'

export function GuidePane({
  hub,
  item,
  topInset,
  scrollY,
}: {
  hub: Hub
  item: CatalogComponent
  topInset: number
  scrollY: SharedValue<number>
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const nav = useNav()
  const scroll = useChromeScroll(scrollY)
  const clock = useClock(true)
  const [status, copy] = useCopy()
  const command =
    item.accessTier === 'pro' ? proCommand(item.slug) : freeCommand(WEB_BASE_URL, item.slug)
  return (
    <Animated.ScrollView
      {...scroll}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.page, { paddingTop: topInset + 8 }]}
    >
      <HubHead hub={hub} />
      <View style={styles.stage}>
        <ComponentPoster item={item} clock={clock} inset="flush" />
      </View>
      <Text style={[styles.summary, { color: palette.foreground }]}>
        {componentText(item, locale).summary}
      </Text>
      <View style={[styles.command, { borderColor: palette.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.code}>
          <Text selectable style={[styles.codeText, { color: palette.foreground }]}>
            {command}
          </Text>
        </ScrollView>
        <Button
          size="sm"
          variant="ghost"
          label={status === 'copied' ? m.hub.copied : m.hub.copy}
          onPress={() => void copy(command)}
        />
      </View>
      <Button
        variant="secondary"
        label={m.openComponent}
        onPress={() => nav.openComponent(item.slug)}
        style={styles.open}
      />
    </Animated.ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { gap: 20, paddingHorizontal: 16, paddingBottom: LAYOUT.tabBarClearance },
  stage: { height: 260, overflow: 'hidden', borderRadius: 20 },
  summary: { fontSize: 16, lineHeight: 26 },
  command: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 14,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 4,
    paddingVertical: 8,
  },
  code: { flex: 1 },
  codeText: { fontFamily: MONO, fontSize: 13, lineHeight: 20 },
  open: { alignSelf: 'flex-start' },
})

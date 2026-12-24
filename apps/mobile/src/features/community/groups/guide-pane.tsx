/** The first channel of a component group: hero, install command and where to go next. */
import type { CatalogComponent } from '@marketplace/shared'
import * as Clipboard from 'expo-clipboard'
import { useEffect, useRef, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha, BLACK } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { Button } from '../../../ui/controls/button'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { GroupHeading } from '../nav/channel-item'
import { Entrance } from '../parts/entrance'
import { HubIcon } from '../parts/hub-icon'
import { useCommunity } from '../state/community-context'
import type { GroupChannel } from '../state/use-hub'
import { GuideHero } from './guide-hero'

const RISE = { ms: 380, stagger: 60 } as const
const COPIED_MS = 1800

function InstallStrip({ slug }: { slug: string }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const command = `npx shadcn@latest add @luva/${slug}`
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    if (!(await Clipboard.setStringAsync(command).catch(() => false))) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
  }
  return (
    <View
      style={[
        styles.strip,
        {
          borderColor: alpha(palette.border, 0.85),
          backgroundColor: palette.surface,
          boxShadow: `0 1px 2px ${alpha(BLACK, 0.05)}`,
        },
      ]}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.command}>
        <Text selectable style={[styles.code, { color: palette.foreground }]}>
          {command}
        </Text>
      </ScrollView>
      <ScalePressable
        onPress={() => void copy()}
        hitSlop={8}
        accessibilityRole="button"
        style={[
          styles.copy,
          { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.background },
        ]}
      >
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.copyText, { color: palette.foreground }]}
        >
          {copied ? m.copiedLabel : m.copyLabel}
        </Text>
      </ScalePressable>
    </View>
  )
}

export function GuidePane({
  item,
  onOpenChannel,
}: {
  item: CatalogComponent
  onOpenChannel: (channel: GroupChannel) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const nav = useNav()
  const { joined, toggleJoin } = useCommunity()
  const steps = [
    { channel: 'help', text: m.guideStepHelp, icon: 'forum' },
    { channel: 'showcase', text: m.guideStepShowcase, icon: 'forum' },
    { channel: 'chat', text: m.guideStepChat, icon: 'hash' },
  ] as const
  return (
    /* keyed by the group, so the entrance plays again for another one */
    <ScrollView
      key={item.slug}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.page}
    >
      <Entrance order={0} {...RISE}>
        <GuideHero
          item={item}
          joined={joined.includes(item.slug)}
          onToggleJoin={() => toggleJoin(item.slug)}
        />
      </Entrance>
      <Entrance order={1} {...RISE}>
        <View style={styles.section}>
          <GroupHeading title={m.guideInstallTitle} />
          <InstallStrip slug={item.slug} />
        </View>
      </Entrance>
      <Entrance order={2} {...RISE}>
        <View style={styles.section}>
          <GroupHeading title={m.guideChannelsTitle} />
          {steps.map(({ channel, text, icon }) => (
            <ScalePressable
              key={channel}
              onPress={() => onOpenChannel(channel)}
              accessibilityRole="button"
              style={[
                styles.step,
                {
                  borderColor: alpha(palette.border, 0.8),
                  backgroundColor: alpha(palette.surface, 0.85),
                },
              ]}
            >
              <View style={[styles.channel, { backgroundColor: alpha(palette.primary, 0.14) }]}>
                <HubIcon name={icon} color={palette.primary} size={12} />
                <Text style={[styles.channelText, { color: palette.primary }]}>
                  {m.compChannels[channel]}
                </Text>
              </View>
              <Text style={[styles.stepText, { color: palette.mutedForeground }]}>{text}</Text>
            </ScalePressable>
          ))}
        </View>
      </Entrance>
      <View style={[styles.foot, { borderTopColor: alpha(palette.border, 0.75) }]}>
        <Button
          size="sm"
          label={m.postInComponent(item.slug)}
          onPress={() => nav.open({ name: 'new-thread', component: item.slug })}
        />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: {
    gap: 24,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: LAYOUT.tabBarClearance,
  },
  section: { gap: 10 },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  command: { flex: 1 },
  code: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
  copy: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  copyText: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  step: { alignItems: 'flex-start', gap: 8, borderRadius: 12, borderWidth: 1, padding: 14 },
  channel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  channelText: { fontFamily: MONO, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  stepText: { fontSize: 12, lineHeight: 20 },
  foot: { alignItems: 'flex-start', borderTopWidth: 1, paddingTop: 16 },
})

/** Left rail of the drawer: home, the joined component groups, and the group explorer. */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { ScrollView, StyleSheet, View } from 'react-native'

import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, EMERALD, SKY, VIOLET, WHITE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { monogram } from '../parts/format'
import { HubIcon } from '../parts/hub-icon'
import { useCommunity } from '../state/community-context'
import type { Hub } from '../state/use-hub'
import { RailItem, RailRule } from './rail-item'

const TONES: Record<CatalogCategory, { 400: string; 500: string; 600: string }> = {
  animation: VIOLET,
  'react-component': SKY,
  tool: EMERALD,
}

/** The three steps of the logo in one colour. */
function BrandMark({ color }: { color: string }) {
  return (
    <View style={styles.mark}>
      {[0.55, 0.82, 1].map((strength, step) => (
        <View
          key={strength}
          style={[
            styles.step,
            {
              left: 3.7 + step * 4.35,
              top: 12.4 - step * 4.35,
              backgroundColor: alpha(color, strength),
            },
          ]}
        />
      ))}
    </View>
  )
}

export function GroupRail({ items, hub }: { items: readonly CatalogComponent[]; hub: Hub }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const { joined } = useCommunity()

  /* a group opened without joining shows with a dashed edge */
  const shown = hub.slug && !joined.includes(hub.slug) ? [...joined, hub.slug] : joined
  const groups = shown.flatMap((slug) => items.find((item) => item.slug === slug) ?? [])
  const home = hub.slug === null && !hub.exploring
  const plain = { fill: palette.surface, edge: alpha(palette.border, 0.8) }
  const primary = { fill: palette.primary, edge: alpha(palette.primary, 0.6) }
  return (
    <ScrollView
      accessibilityLabel={m.serverRailLabel}
      showsVerticalScrollIndicator={false}
      style={[
        styles.rail,
        {
          backgroundColor: alpha(palette.muted, 0.55),
          borderRightColor: alpha(palette.border, 0.75),
        },
      ]}
      contentContainerStyle={styles.list}
    >
      <RailItem
        label={m.homeServerTitle}
        active={home}
        idle={plain}
        on={primary}
        onPress={hub.goHome}
      >
        <BrandMark color={home ? palette.primaryForeground : palette.foreground} />
      </RailItem>
      <RailRule />
      {groups.map((group) => {
        const tone = TONES[group.category]
        const active = hub.slug === group.slug && !hub.exploring
        return (
          <RailItem
            key={group.slug}
            label={group.name}
            active={active}
            idle={{ fill: alpha(tone[500], 0.16), edge: alpha(tone[500], 0.3) }}
            on={{ fill: tone[600], edge: alpha(tone[400], 0.5) }}
            dashed={!joined.includes(group.slug)}
            onPress={() => hub.openGroup(group.slug)}
          >
            <Text style={[styles.letters, { color: active ? WHITE : palette.foreground }]}>
              {monogram(group.name)}
            </Text>
            {group.accessTier === 'pro' ? (
              <View
                style={[styles.dot, { borderColor: palette.surface, backgroundColor: VIOLET[500] }]}
              />
            ) : null}
          </RailItem>
        )
      })}
      <RailItem
        label={m.exploreGroups}
        active={hub.exploring}
        idle={{ fill: palette.surface, edge: palette.border }}
        on={primary}
        dashed={!hub.exploring}
        onPress={hub.explore}
      >
        <HubIcon
          name="plus"
          color={hub.exploring ? palette.primaryForeground : EMERALD[600]}
          size={18}
        />
      </RailItem>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  rail: { width: 70, flexGrow: 0, borderRightWidth: 1 },
  list: { alignItems: 'center', gap: 10, paddingVertical: 14 },
  mark: { width: 22, height: 22 },
  step: { position: 'absolute', width: 6, height: 6, borderRadius: 1.65 },
  letters: { fontFamily: MONO, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  dot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
})

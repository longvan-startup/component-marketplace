/** Popup header: name, version, tier, then stage theme, save, link and community. */
import type { CatalogComponent } from '@marketplace/shared'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'

import { componentShareUrl, resolveAccessTier } from '../../../data/catalog/catalog-view'
import { benchCopy } from '../../../i18n/catalog/bench'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, ROSE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Badge } from '../../../ui/controls/badge'
import { useCopy } from '../../../ui/controls/copy-button'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { WEB_BASE_URL } from '../../../web-url'
import { useHeartPop } from '../gallery/favorite-button'

function Action({
  label,
  selected,
  tint,
  onPress,
  children,
}: {
  label: string
  selected?: boolean
  tint?: string
  onPress: () => void
  children: ReactNode
}) {
  const { palette } = useTheme()
  return (
    <ScalePressable
      scaleTo={0.96}
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={[
        styles.action,
        {
          backgroundColor: tint ? alpha(tint, 0.1) : palette.surface,
          borderColor: tint ? alpha(tint, 0.35) : palette.border,
        },
      ]}
    >
      {children}
    </ScalePressable>
  )
}

interface BenchHeaderProps {
  item: CatalogComponent
  saved: boolean
  stageTheme: 'dark' | 'light' | null
  tabs: ReactNode
  onToggleSave: () => void
  onToggleTheme: () => void
  onOpenCommunity: () => void
  onClose: () => void
}

export function BenchHeader(props: BenchHeaderProps) {
  const { item, saved, stageTheme } = props
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].popup
  const heart = useHeartPop()
  const [copied, copy] = useCopy()
  const tier = resolveAccessTier(item)
  return (
    <View style={[styles.header, { borderBottomColor: palette.border }]}>
      <View style={styles.top}>
        <View style={styles.heading}>
          <Text
            numberOfLines={1}
            accessibilityRole="header"
            style={[styles.name, { color: palette.foreground }]}
          >
            {item.name}
          </Text>
          <Text
            style={[
              styles.version,
              {
                color: palette.mutedForeground,
                borderColor: palette.border,
                backgroundColor: alpha(palette.muted, 0.7),
              },
            ]}
          >
            v{item.latestVersion}
          </Text>
          <Badge
            label={tier === 'pro' ? 'Pro' : 'Free'}
            tone={tier === 'pro' ? 'accent' : 'success'}
          />
        </View>
        <ScalePressable
          onPress={props.onClose}
          accessibilityRole="button"
          accessibilityLabel={m.close}
          style={styles.close}
        >
          <LuvaIcon name="close" color={palette.foreground} size={20} />
        </ScalePressable>
      </View>
      <View style={styles.actions}>
        {stageTheme ? (
          <Action
            label={m.stageThemeToggle(stageTheme === 'dark' ? 'light' : 'dark')}
            selected={stageTheme === 'light'}
            onPress={props.onToggleTheme}
          >
            <LuvaIcon
              name={stageTheme === 'light' ? 'stage-sun' : 'stage-moon'}
              color={palette.foreground}
              size={14}
            />
          </Action>
        ) : null}
        <Action
          label={
            saved ? catalogCopy[locale].unsave(item.name) : catalogCopy[locale].save(item.name)
          }
          selected={saved}
          tint={saved ? ROSE[500] : undefined}
          onPress={() => {
            props.onToggleSave()
            heart.pop(!saved)
          }}
        >
          <Animated.View style={heart.style}>
            <LuvaIcon
              name={saved ? 'heart-filled' : 'heart'}
              color={saved ? ROSE[500] : palette.foreground}
              size={16}
            />
          </Animated.View>
        </Action>
        <Action
          label={copied === 'copied' ? benchCopy[locale].guide.copied : m.copyLink(item.name)}
          onPress={() => void copy(componentShareUrl(WEB_BASE_URL, item.slug))}
        >
          <LuvaIcon
            name={copied === 'copied' ? 'copied' : 'link'}
            color={copied === 'copied' ? palette.primary : palette.foreground}
            size={15}
          />
        </Action>
        <Action
          label={m.communityLabel(item.name)}
          tint={palette.primary}
          onPress={props.onOpenCommunity}
        >
          <LuvaIcon name="users" color={palette.primary} size={15} />
          <Text style={[styles.community, { color: palette.primary }]}>{m.community}</Text>
        </Action>
      </View>
      {props.tabs ? <View style={styles.tabs}>{props.tabs}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  header: { gap: 10, borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  heading: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, lineHeight: 24, fontWeight: '600', letterSpacing: -0.4 },
  version: {
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 16.5,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  action: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
  },
  community: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  tabs: { alignItems: 'center' },
})

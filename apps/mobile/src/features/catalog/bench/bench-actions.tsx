/**
 * The popup's actions, like the web: stage light, save and copy link share one
 * capsule of icons. Community opens another page, so it stays apart, with its name.
 */
import type { CatalogComponent } from '@marketplace/shared'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'

import { componentShareUrl } from '../../../data/catalog/catalog-view'
import { benchCopy } from '../../../i18n/catalog/bench'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { useCopy } from '../../../ui/controls/copy-button'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'
import { WEB_BASE_URL } from '../../../web-url'
import { useHeartPop } from '../gallery/favorite-button'

function IconAction({
  label,
  selected,
  fill,
  onPress,
  children,
}: {
  label: string
  selected?: boolean
  fill?: string
  onPress: () => void
  children: ReactNode
}) {
  return (
    <ScalePressable
      scaleTo={0.94}
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8, left: 2, right: 2 }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={[styles.icon, fill ? { backgroundColor: fill } : null]}
    >
      {children}
    </ScalePressable>
  )
}

export interface BenchActionsProps {
  item: CatalogComponent
  saved: boolean
  /** null for a component without a live demo, which has no stage to light. */
  stageTheme: 'dark' | 'light' | null
  onToggleSave: () => void
  onToggleTheme: () => void
  onOpenCommunity: () => void
}

export function BenchActions(props: BenchActionsProps) {
  const { item, saved, stageTheme } = props
  const { palette } = useTheme()
  const { locale } = useLocale()
  const { popup: m, guide } = benchCopy[locale]
  const heart = useHeartPop()
  const [status, copy] = useCopy()
  const idle = palette.mutedForeground
  const link = {
    idle: { icon: 'link', color: idle, label: m.copyLink(item.name) },
    copied: { icon: 'copied', color: palette.primary, label: guide.copied },
    failed: { icon: 'close', color: palette.danger, label: guide.copyFailed },
  } as const
  return (
    <View style={styles.actions}>
      <View
        style={[
          styles.capsule,
          { backgroundColor: alpha(palette.muted, 0.8), borderColor: alpha(palette.border, 0.8) },
        ]}
      >
        {stageTheme ? (
          <IconAction
            label={m.stageThemeToggle(stageTheme === 'dark' ? 'light' : 'dark')}
            selected={stageTheme === 'light'}
            onPress={props.onToggleTheme}
          >
            <LuvaIcon
              name={stageTheme === 'light' ? 'stage-sun' : 'stage-moon'}
              color={idle}
              size={16}
            />
          </IconAction>
        ) : null}
        <IconAction
          label={
            saved ? catalogCopy[locale].unsave(item.name) : catalogCopy[locale].save(item.name)
          }
          selected={saved}
          fill={saved ? palette.foreground : undefined}
          onPress={() => {
            props.onToggleSave()
            heart.pop(!saved)
          }}
        >
          <Animated.View style={heart.style}>
            <LuvaIcon
              name={saved ? 'heart-filled' : 'heart'}
              color={saved ? palette.background : idle}
              size={16}
            />
          </Animated.View>
        </IconAction>
        <IconAction
          label={link[status].label}
          fill={status === 'idle' ? undefined : palette.surface}
          onPress={() => void copy(componentShareUrl(WEB_BASE_URL, item.slug))}
        >
          <LuvaIcon name={link[status].icon} color={link[status].color} size={16} />
        </IconAction>
      </View>
      <ScalePressable
        scaleTo={0.96}
        onPress={props.onOpenCommunity}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={m.communityLabel(item.name)}
        style={[
          styles.community,
          {
            backgroundColor: alpha(palette.primary, 0.1),
            borderColor: alpha(palette.primary, 0.35),
          },
        ]}
      >
        <LuvaIcon name="users" color={palette.primary} size={15} />
        <Text style={[styles.communityText, { color: palette.primary }]}>{m.community}</Text>
      </ScalePressable>
    </View>
  )
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  capsule: { flexDirection: 'row', gap: 4, borderRadius: 999, borderWidth: 1, padding: 4 },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  community: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  communityText: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
})

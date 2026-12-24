/** Previous and next buttons around a strip of small tiles, below the arc. */
import type { CatalogComponent } from '@marketplace/shared'
import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, WHITE, ZINC } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { ComponentPoster } from '../../catalog/posters/component-poster'

const ART_WIDTH = 224
const ART_HEIGHT = 176
const ART_SCALE = 0.19
const EASE = Easing.bezier(0.23, 1, 0.32, 1)

function DockTile({
  item,
  active,
  onPress,
}: {
  item: CatalogComponent
  active: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  const lift = useSharedValue(active ? -3 : 0)
  useEffect(() => {
    lift.value = withTiming(active ? -3 : 0, { duration: 220, easing: EASE })
  }, [active, lift])
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }))

  return (
    <Animated.View style={style}>
      <Pressable
        onPress={onPress}
        hitSlop={{ top: 10, bottom: 10, left: 2, right: 2 }}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={item.name}
        style={[
          styles.tile,
          { borderColor: active ? palette.primary : palette.border, opacity: active ? 1 : 0.75 },
        ]}
      >
        <View pointerEvents="none" style={styles.art}>
          <ComponentPoster item={item} />
        </View>
        {active ? <View style={styles.underline} /> : null}
      </Pressable>
    </Animated.View>
  )
}

function StepButton({ next, onPress }: { next: boolean; onPress: () => void }) {
  const { palette } = useTheme()
  const { t } = useLocale()
  return (
    <ScalePressable
      scaleTo={0.95}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t(next ? 'featuredNext' : 'featuredPrevious')}
      style={[styles.step, { backgroundColor: palette.surface, borderColor: palette.border }]}
    >
      <LuvaIcon
        name={next ? 'chevron-right' : 'chevron-left'}
        color={palette.foreground}
        size={16}
      />
    </ScalePressable>
  )
}

export function ArcDock({
  items,
  activeIndex,
  onSelect,
  onStep,
}: {
  items: readonly CatalogComponent[]
  activeIndex: number
  onSelect: (index: number) => void
  onStep: (delta: 1 | -1) => void
}) {
  const { palette } = useTheme()
  return (
    <View style={styles.row}>
      <StepButton next={false} onPress={() => onStep(-1)} />
      <View
        style={[styles.dock, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        {items.map((item, index) => (
          <DockTile
            key={item.id}
            item={item}
            active={index === activeIndex}
            onPress={() => onSelect(index)}
          />
        ))}
      </View>
      <StepButton next onPress={() => onStep(1)} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  step: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dock: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
    shadowColor: BLACK,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
  tile: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: ZINC[950],
  },
  art: {
    position: 'absolute',
    width: ART_WIDTH,
    height: ART_HEIGHT,
    left: (26 - ART_WIDTH) / 2,
    top: (26 - ART_HEIGHT) / 2,
    transform: [{ scale: ART_SCALE }],
  },
  underline: {
    position: 'absolute',
    left: 4,
    right: 4,
    bottom: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: alpha(WHITE, 0.95),
  },
})

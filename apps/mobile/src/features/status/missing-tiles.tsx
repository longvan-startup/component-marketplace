/** "404" as three thick blocks in a tray. The zero has fallen out: drag it back or tap it. */
import { StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { type SharedValue } from 'react-native-reanimated'

import { useLocale } from '../../i18n/locale-context'
import { statusCopy } from '../../i18n/shell/status'
import { alpha, mix } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../../ui/typography/text'
import { TILE, useFourStyle, useZeroTile } from './use-zero-tile'

/** The solid lower edge that makes a tile read as a thick block. */
function edge(color: string, share: number, stage: string): string {
  return `0 6px 0 ${mix(color, share, stage, 100 - share)}`
}

function Four({
  index,
  color,
  ink,
  shadow,
  knock,
}: {
  index: number
  color: string
  ink: string
  shadow: string
  knock: SharedValue<number>
}) {
  const style = useFourStyle(index, knock)
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.tile, { backgroundColor: color, boxShadow: shadow }, style]}
    >
      <Text style={[styles.digit, { color: ink }]}>4</Text>
    </Animated.View>
  )
}

export function MissingTiles() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = statusCopy[locale]
  const { fixed, toggle, gesture, tile, knock } = useZeroTile()
  return (
    <View style={styles.toy}>
      <View
        style={[styles.tray, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Four
          index={0}
          color={palette.primaryLight}
          ink={palette.stage}
          shadow={edge(palette.primaryLight, 65, palette.stage)}
          knock={knock}
        />
        <View style={styles.gap}>
          <View
            style={[
              StyleSheet.absoluteFill,
              styles.slot,
              fixed
                ? { borderColor: 'transparent' }
                : { borderColor: alpha(palette.primary, 0.45), backgroundColor: palette.muted },
            ]}
          />
          <GestureDetector gesture={gesture}>
            <Animated.View
              collapsable={false}
              accessible
              accessibilityRole="button"
              accessibilityLabel={fixed ? m.takeTileOut : m.putTileBack}
              accessibilityActions={[{ name: 'activate' }]}
              onAccessibilityAction={toggle}
              style={[
                styles.tile,
                {
                  backgroundColor: palette.primary,
                  boxShadow: edge(palette.primary, 62, palette.stage),
                },
                tile,
              ]}
            >
              <Text style={[styles.digit, { color: palette.primaryForeground }]}>0</Text>
            </Animated.View>
          </GestureDetector>
        </View>
        <Four
          index={1}
          color={palette.primaryDark}
          ink={palette.primaryForeground}
          shadow={edge(palette.primaryDark, 60, palette.stage)}
          knock={knock}
        />
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={[styles.hint, { color: palette.mutedForeground }]}
      >
        {fixed ? m.tileDone : m.tileHint}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  toy: { alignItems: 'center' },
  /* the bottom margin is where the fallen zero lies */
  tray: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 28,
    borderWidth: 1,
    padding: 10,
    paddingBottom: 14,
    marginBottom: 112 + 8,
  },
  gap: { ...TILE, zIndex: 1 },
  slot: { borderRadius: 20, borderWidth: 2, borderStyle: 'dashed' },
  tile: { ...TILE, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 60, lineHeight: 60, fontWeight: '700' },
  hint: { fontSize: 14, lineHeight: 20 },
})

/** Why card 3: a scan line crosses the dark and light halves while VI/EN toggles. */
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { backOut, segment, sineInOut, yoyo } from '../../../effects/timeline'
import { alpha, VIOLET, WHITE, ZINC } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

/* to EN at 0.6s, back to VI at 2.1s, 0.4s each, then a 0.9s gap */
const LANG_CYCLE = 2.5 + 0.9

function Half({ background, block, ink }: { background: string; block: string; ink: string }) {
  return (
    <View style={[styles.half, { backgroundColor: background }]}>
      <View style={[styles.block, { backgroundColor: block }]} />
      <View style={[styles.line, { width: 32, backgroundColor: alpha(ink, 0.75) }]} />
      <View style={[styles.line, { width: 24, backgroundColor: alpha(ink, 0.3) }]} />
    </View>
  )
}

export function WhyThemes({ clock, zoom }: { clock: SharedValue<number>; zoom: number }) {
  const { palette } = useTheme()
  const scan = useAnimatedStyle(() => ({
    transform: [{ translateX: -24 + 48 * sineInOut(yoyo(clock.value, 1.8)) }],
  }))
  const thumb = useAnimatedStyle(() => {
    const t = clock.value % LANG_CYCLE
    const out = backOut(segment(t, 0.6, 0.4), 1.7)
    const back = backOut(segment(t, 2.1, 0.4), 1.7)
    return { transform: [{ translateX: 24 * (out - back) }] }
  })

  return (
    <View style={[styles.row, { transform: [{ scale: zoom }] }]}>
      <View style={[styles.window, { borderColor: palette.border }]}>
        <Half background={ZINC[950]} block={VIOLET[400]} ink={WHITE} />
        <Half background={ZINC[100]} block={VIOLET[600]} ink={ZINC[900]} />
        <Animated.View style={[styles.scan, { backgroundColor: palette.primary }, scan]} />
      </View>
      <View
        style={[styles.toggle, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Animated.View
          style={[
            styles.thumb,
            {
              borderColor: alpha(palette.primary, 0.5),
              backgroundColor: alpha(palette.primary, 0.2),
            },
            thumb,
          ]}
        />
        <Text style={[styles.lang, { color: palette.foreground }]}>VI</Text>
        <Text style={[styles.lang, { color: palette.foreground }]}>EN</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  window: {
    width: 112,
    height: 64,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  half: { flex: 1, justifyContent: 'center', gap: 6, padding: 10 },
  block: { width: 12, height: 12, borderRadius: 4 },
  line: { height: 6, borderRadius: 3 },
  scan: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    marginLeft: -1,
    width: 2,
    boxShadow: `0px 0px 12px ${VIOLET[400]}`,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    padding: 4,
  },
  thumb: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    width: 24,
    borderRadius: 999,
    borderWidth: 1,
  },
  lang: {
    width: 24,
    textAlign: 'center',
    fontFamily: MONO,
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '700',
  },
})

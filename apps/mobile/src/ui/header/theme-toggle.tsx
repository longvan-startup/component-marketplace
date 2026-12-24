/**
 * Light and dark switch: the sun's rays spin away while its disc grows and a
 * second circle slides in to carve the moon. The tap is where the blocks start.
 */
import { Canvas, Circle, Group, Path, Skia } from '@shopify/react-native-skia'
import { useEffect, useMemo, useRef } from 'react'
import { StyleSheet } from 'react-native'
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'

import { backOut, lerp, quadOut } from '../../effects/timeline'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useAppearance } from '../../shell/appearance/appearance-context'
import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../primitives'

const MORPH_MS = 600
const SIZE = 20

function rayPath() {
  const path = Skia.PathBuilder.Make()
  for (let i = 0; i < 8; i += 1) {
    const x = Math.sin((i * Math.PI) / 4)
    const y = -Math.cos((i * Math.PI) / 4)
    path.moveTo(12 + x * 10.5, 12 + y * 10.5).lineTo(12 + x * 8.5, 12 + y * 8.5)
  }
  return path.build()
}

export function ThemeToggle() {
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const { switchTheme } = useAppearance()
  const m = layoutCopy[locale]
  const dark = resolved === 'dark'
  const rays = useMemo(rayPath, [])
  /* runs from the old shape to the new one, so the overshoot always leads */
  const t = useSharedValue(1)
  const from = useSharedValue(dark ? 1 : 0)
  const to = useSharedValue(dark ? 1 : 0)
  const shown = useRef(dark)

  useEffect(() => {
    if (shown.current === dark) return
    shown.current = dark
    from.value = dark ? 0 : 1
    to.value = dark ? 1 : 0
    t.value = 0
    t.value = withTiming(1, { duration: MORPH_MS, easing: Easing.linear })
  }, [dark, from, to, t])

  const radius = useDerivedValue(() =>
    lerp(lerp(5, 9, from.value), lerp(5, 9, to.value), backOut(t.value, 1.6)),
  )
  const bite = useDerivedValue(() => {
    const moon = lerp(from.value, to.value, quadOut(t.value))
    return Skia.PathBuilder.Make()
      .addCircle(lerp(30, 17, moon), lerp(-4, 7, moon), 8)
      .build()
  })
  const spin = useDerivedValue(() => {
    const moon = lerp(from.value, to.value, backOut(t.value, 1.4))
    return [{ rotate: (moon * 135 * Math.PI) / 180 }, { scale: lerp(1, 0.3, moon) }]
  })
  const rayOpacity = useDerivedValue(() =>
    Math.min(1, Math.max(0, 1 - lerp(from.value, to.value, backOut(t.value, 1.4)))),
  )
  return (
    <ScalePressable
      onPress={({ nativeEvent }) =>
        switchTheme(dark ? 'light' : 'dark', { x: nativeEvent.pageX, y: nativeEvent.pageY })
      }
      accessibilityRole="button"
      accessibilityLabel={dark ? m.toLight : m.toDark}
      style={styles.button}
    >
      <Canvas pointerEvents="none" style={styles.icon}>
        <Group transform={[{ scale: SIZE / 24 }]}>
          <Group clip={bite} invertClip>
            <Circle cx={12} cy={12} r={radius} color={palette.foreground} />
          </Group>
          <Group origin={{ x: 12, y: 12 }} transform={spin} opacity={rayOpacity}>
            <Path
              path={rays}
              style="stroke"
              strokeWidth={2}
              strokeCap="round"
              color={palette.foreground}
            />
          </Group>
        </Group>
      </Canvas>
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  icon: { width: SIZE, height: SIZE },
})

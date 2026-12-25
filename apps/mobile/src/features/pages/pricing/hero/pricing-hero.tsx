/** "Luva Pro" with floating glass over a fading grid. Tap it for a bounce. */
import {
  BlurMask,
  Canvas,
  Group,
  Mask,
  Path,
  RadialGradient,
  Rect,
  RoundedRect,
  Skia,
  vec,
} from '@shopify/react-native-skia'
import { useMemo } from 'react'
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

import { useSectionView } from '../../../../effects/in-view'
import { useClock } from '../../../../effects/use-clock'
import { alpha, BLACK } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { Text } from '../../../../ui/typography/text'
import { pulseEase } from './glass-blocks'
import { GlassSculpture } from './glass-sculpture'

const GRID = 44
const GRID_HEIGHT = 300
const STAGE_HEIGHT = 164
/* the web's main padding */
const SIDE = 16
/* the glow is blurred by 64px, so the canvas reaches past it on every side */
const BLEED = 120
const GRID_TOP = 8

function Backdrop({ screen, dark }: { screen: number; dark: boolean }) {
  const width = screen - SIDE * 2
  const { palette } = useTheme()
  const lines = useMemo(() => {
    const path = Skia.PathBuilder.Make()
    for (let x = 0.5; x < width; x += GRID) path.moveTo(x, 0).lineTo(x, GRID_HEIGHT)
    for (let y = 0.5; y < GRID_HEIGHT; y += GRID) path.moveTo(0, y).lineTo(width, y)
    return path.build()
  }, [width])
  const rx = width * 0.62
  const ry = GRID_HEIGHT * 0.6
  const cx = width / 2
  const cy = GRID_HEIGHT * 0.46
  return (
    <Canvas pointerEvents="none" style={[styles.grid, { width: screen }]}>
      <Group transform={[{ translateX: SIDE }, { translateY: BLEED + GRID_TOP }]}>
        <Mask
          mask={
            <Group
              transform={[{ translateX: cx }, { translateY: cy }, { scaleX: rx }, { scaleY: ry }]}
            >
              <Rect x={-2} y={-2} width={4} height={4}>
                <RadialGradient
                  c={vec(0, 0)}
                  r={1}
                  colors={[BLACK, alpha(BLACK, 0)]}
                  positions={[0, 0.74]}
                />
              </Rect>
            </Group>
          }
        >
          <Path
            path={lines}
            style="stroke"
            strokeWidth={1}
            color={alpha(palette.foreground, 0.06)}
          />
        </Mask>
        <RoundedRect
          x={cx - 144}
          y={56}
          width={288}
          height={128}
          r={64}
          color={alpha(palette.primary, dark ? 0.22 : 0.14)}
        >
          <BlurMask blur={64} style="normal" />
        </RoundedRect>
      </Group>
    </Canvas>
  )
}

export function PricingHero({ subtitle }: { subtitle: string }) {
  const { palette, resolved } = useTheme()
  const { width } = useWindowDimensions()
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const reduced = useReducedMotion()
  const pulse = useSharedValue(1)
  const dark = resolved === 'dark'

  const bounce = () => {
    if (reduced) return
    pulse.value = withSequence(
      withTiming(1.1, { duration: 160, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 550, easing: pulseEase }),
    )
  }

  return (
    <View style={styles.hero}>
      <Backdrop screen={width} dark={dark} />
      <Pressable onPressIn={bounce} accessibilityRole="header" accessibilityLabel="Luva Pro">
        <GlassSculpture
          width={width}
          height={STAGE_HEIGHT}
          color={palette.foreground}
          dark={dark}
          clock={clock}
          pulse={pulse}
        />
      </Pressable>
      <Text
        textBreakStrategy="balanced"
        style={[styles.subtitle, { color: palette.mutedForeground }]}
      >
        {subtitle}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: 30.8, paddingBottom: 24 },
  grid: { position: 'absolute', top: -BLEED, left: 0, height: GRID_HEIGHT + BLEED * 2 },
  subtitle: {
    /* the stage is taller than the web's title box */
    marginTop: -25.2,
    fontSize: 14,
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: SIDE * 2,
  },
})

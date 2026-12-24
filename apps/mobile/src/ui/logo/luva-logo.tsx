/** The Luva UI lockup: three blocks that hop over the letters of the name. */
import { useCallback, useMemo, useRef, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { useClock } from '../../effects/use-clock'
import { BRAND_SHADES } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { resolveInterFamily } from '../typography/inter-family'
import { Block, Letter } from './logo-parts'
import { type Box, buildLogoTracks } from './logo-tracks'

export const BRAND_NAME = 'Luva UI'

const CHARS = Array.from(BRAND_NAME).map((char, index) => ({ char, id: `${index}-${char}` }))

/** Resting corners of the blocks, in em: bottom left to top right. */
const CORNERS = [
  [0, 0.9],
  [0.45, 0.45],
  [0.9, 0],
] as const

const SIZES = {
  default: { font: 20, line: 28, weight: '600' },
  large: { font: 22, line: 32, weight: '700' },
} as const

export function LuvaLogo({ size = 'default' }: { size?: keyof typeof SIZES }) {
  const { palette, resolved } = useTheme()
  const reduced = useReducedMotion()
  const clock = useClock(true)
  const { font, line, weight } = SIZES[size]
  const shades = BRAND_SHADES[resolved]
  const [letters, setLetters] = useState<readonly Box[] | null>(null)
  const measured = useRef<(Box | undefined)[]>([])

  const measure = useCallback((index: number, event: LayoutChangeEvent) => {
    measured.current[index] = event.nativeEvent.layout
    const boxes = CHARS.map((_, i) => measured.current[i])
    if (boxes.every((box) => box !== undefined)) setLetters(boxes)
  }, [])

  const mark = font * 1.6
  const markTop = (line - mark) / 2
  const blocks = useMemo(
    () =>
      CORNERS.map(([x, y]) => ({
        x: x * font,
        y: y * font,
        width: font * 0.7,
        height: font * 0.7,
      })),
    [font],
  )
  const tracks = useMemo(() => {
    if (!letters || reduced) return null
    /* letters are measured inside the word, blocks inside the mark */
    const shifted = letters.map((box) => ({
      ...box,
      x: box.x + mark + font * 0.4,
      y: box.y - markTop,
    }))
    return buildLogoTracks(BRAND_NAME, blocks, shifted, font)
  }, [letters, blocks, font, mark, markTop, reduced])
  const look = {
    fontSize: font,
    lineHeight: line,
    fontFamily: resolveInterFamily(weight, false) ?? 'Inter_600SemiBold',
  }
  return (
    <View
      accessible
      accessibilityLabel={BRAND_NAME}
      style={[styles.lockup, { gap: font * 0.4, height: line }]}
    >
      <View style={[styles.mark, { width: mark, height: mark }]}>
        {blocks.map((box, index) => (
          <Block
            key={box.x}
            box={box}
            color={shades[index] ?? palette.primary}
            tracks={tracks?.blocks[index]}
            clock={clock}
          />
        ))}
      </View>
      <View style={styles.word}>
        {CHARS.map(({ char, id }, index) => (
          <Letter
            key={id}
            char={char}
            look={look}
            shades={shades}
            ink={palette.foreground}
            tracks={tracks?.letters[index]}
            clock={clock}
            onLayout={(event) => measure(index, event)}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  lockup: { flexDirection: 'row', alignItems: 'center' },
  mark: { zIndex: 1 },
  word: { flexDirection: 'row' },
})

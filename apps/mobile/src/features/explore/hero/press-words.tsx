/**
 * A line of text where every letter is its own view, so each one dents under
 * the finger. Screen readers get the whole line from the parent.
 */
import { createContext, useContext } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { letterDent, PRESS_SPRING } from '../../../effects/press/press-math'
import { resolveInterFamily } from '../../../ui/typography/inter-family'
import { letterMetrics } from '../../../ui/typography/letter-metrics'

type Point = SharedValue<{ x: number; y: number }>

export interface PressTextStyle {
  fontSize: number
  lineHeight: number
  letterSpacing?: number
  fontWeight: '400' | '700'
  color: string
}

/** Position of the enclosing text block inside the hero. */
export const PressContext = createContext<{ touch: Point; block: Point } | null>(null)

function Letter({ char, word, text }: { char: string; word: Point; text: PressTextStyle }) {
  const press = useContext(PressContext)
  if (!press) throw new Error('Letter needs a PressContext')
  const { touch, block } = press
  const box = useSharedValue({ x: 0, y: 0, width: 0, height: 0 })

  const dent = useDerivedValue(() =>
    letterDent(
      touch.value.x,
      touch.value.y,
      block.value.x + word.value.x + box.value.x + box.value.width / 2,
      block.value.y + word.value.y + box.value.y + box.value.height / 2,
      box.value.width / 2,
      box.value.height / 2,
      text.fontSize,
    ),
  )
  const x = useDerivedValue(() => withSpring(dent.value.x, PRESS_SPRING))
  const y = useDerivedValue(() => withSpring(dent.value.y, PRESS_SPRING))
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }))

  return (
    <Animated.Text
      allowFontScaling={false}
      onLayout={(event) => {
        box.value = event.nativeEvent.layout
      }}
      style={[styles.letter, toTextStyle(text), style]}
    >
      {char}
    </Animated.Text>
  )
}

/**
 * A tight line height would cut Vietnamese marks off a single-letter view, so
 * the letter gets room above and below and gives it back as negative margin.
 * Tracking is a margin too: letterSpacing does nothing for one letter.
 */
function toTextStyle({ color, fontSize, fontWeight, letterSpacing, lineHeight }: PressTextStyle) {
  const tall = Math.max(lineHeight, fontSize * 1.5)
  return {
    color,
    ...letterMetrics(fontSize, letterSpacing ?? 0),
    fontFamily: resolveInterFamily(fontWeight, false) ?? undefined,
    lineHeight: tall,
    marginVertical: (lineHeight - tall) / 2,
  }
}

export function PressWord({
  word,
  text,
  onWidth,
}: {
  word: string
  text: PressTextStyle
  onWidth?: (width: number) => void
}) {
  const position = useSharedValue({ x: 0, y: 0 })
  /* NFC keeps a Vietnamese letter and its marks together as one character */
  const letters = Array.from(word.normalize('NFC'))
  return (
    <View
      style={styles.word}
      onLayout={(event) => {
        const { x, y, width } = event.nativeEvent.layout
        position.value = { x, y }
        onWidth?.(width)
      }}
    >
      {letters.map((char, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the letters never reorder
        <Letter key={index} char={char} word={position} text={text} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  word: { flexDirection: 'row' },
  letter: { includeFontPadding: false },
})

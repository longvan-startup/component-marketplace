/** Hero heading and subtitle, laid out like the web and pressable per letter. */
import { type ReactNode, useMemo, useRef, useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { type SharedValue, useDerivedValue, useSharedValue } from 'react-native-reanimated'

import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { balancedWidth } from '../../../ui/typography/balance'
import { PressContext, type PressTextStyle, PressWord } from './press-words'

type Point = SharedValue<{ x: number; y: number }>
/* max-w-[20rem] */
const SUBTITLE_WIDTH = 320
/* a 16px Inter space with its tracking */
const SUBTITLE_GAP = 4.5

function PressLine({
  touch,
  group,
  gap,
  label,
  header = false,
  maxWidth,
  children,
}: {
  touch: Point
  group: Point
  gap: number
  label: string
  header?: boolean
  maxWidth?: number
  children: ReactNode
}) {
  const line = useSharedValue({ x: 0, y: 0 })
  const block = useDerivedValue(() => ({
    x: group.value.x + line.value.x,
    y: group.value.y + line.value.y,
  }))
  const value = useMemo(() => ({ touch, block }), [touch, block])
  return (
    <PressContext.Provider value={value}>
      <View
        accessible
        accessibilityRole={header ? 'header' : 'text'}
        accessibilityLabel={label}
        style={[styles.line, { columnGap: gap, maxWidth }]}
        onLayout={(event) => {
          const { x, y } = event.nativeEvent.layout
          line.value = { x, y }
        }}
      >
        {children}
      </View>
    </PressContext.Provider>
  )
}

/** Breaks the subtitle into even lines, like text-balance on the web. */
function useBalance(text: string) {
  const widths = useRef<{ text: string; words: number[] }>({ text, words: [] })
  const [fit, setFit] = useState({ text: '', width: SUBTITLE_WIDTH })
  if (widths.current.text !== text) widths.current = { text, words: [] }
  const measure = (index: number, width: number) => {
    const { words } = widths.current
    words[index] = width
    if (words.filter((word) => word > 0).length < text.split(' ').length) return
    setFit({ text, width: balancedWidth(words, SUBTITLE_GAP, SUBTITLE_WIDTH) })
  }
  return { text, measure, width: fit.text === text ? fit.width : SUBTITLE_WIDTH }
}

export function HeroText({ touch }: { touch: Point }) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const { width } = useWindowDimensions()
  const group = useSharedValue({ x: 0, y: 0 })
  const balance = useBalance(t('exploreSubtitle'))

  /* clamp(2rem, 8.4vw, 3rem), leading 1.08, tracking -0.035em */
  const size = Math.min(48, Math.max(32, width * 0.084))
  const heading: PressTextStyle = {
    fontSize: size,
    lineHeight: size * 1.08,
    letterSpacing: -0.035 * size,
    fontWeight: '700',
    color: palette.foreground,
  }
  const accent = { ...heading, color: palette.primary }
  const subtitle: PressTextStyle = {
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.2,
    fontWeight: '400',
    color: palette.mutedForeground,
  }
  const start = t('heroStart').trim()
  const highlight = t('heroHighlight')
  const second = t('heroSecond')
  const words = (
    text: string,
    style: PressTextStyle,
    measure?: (index: number, width: number) => void,
  ) =>
    text.split(' ').map((word, index) => (
      <PressWord
        // biome-ignore lint/suspicious/noArrayIndexKey: the words never reorder
        key={`${index}-${word}`}
        word={word}
        text={style}
        onWidth={measure ? (width) => measure(index, width) : undefined}
      />
    ))

  return (
    <View
      style={styles.group}
      onLayout={(event) => {
        const { x, y } = event.nativeEvent.layout
        group.value = { x, y }
      }}
    >
      <PressLine
        header
        touch={touch}
        group={group}
        gap={size * 0.25}
        label={`${start} ${highlight}`}
      >
        {words(start, heading)}
        {words(highlight, accent)}
      </PressLine>
      <PressLine header touch={touch} group={group} gap={size * 0.25} label={second}>
        {words(second, heading)}
      </PressLine>
      <View style={styles.space} />
      <PressLine
        touch={touch}
        group={group}
        gap={SUBTITLE_GAP}
        maxWidth={balance.width}
        label={t('exploreSubtitle')}
      >
        {words(balance.text, subtitle, balance.measure)}
      </PressLine>
    </View>
  )
}

const styles = StyleSheet.create({
  group: { alignItems: 'center', alignSelf: 'stretch' },
  line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  space: { height: 24 },
})

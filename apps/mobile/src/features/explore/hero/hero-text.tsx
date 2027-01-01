/** Hero heading, laid out like the web and pressable per letter. */
import { type ReactNode, useMemo } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { type SharedValue, useDerivedValue, useSharedValue } from 'react-native-reanimated'

import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { PressContext, type PressTextStyle, PressWord } from './press-words'

type Point = SharedValue<{ x: number; y: number }>

function PressLine({
  touch,
  group,
  gap,
  label,
  children,
}: {
  touch: Point
  group: Point
  gap: number
  label: string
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
        accessibilityRole="header"
        accessibilityLabel={label}
        style={[styles.line, { columnGap: gap }]}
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

export function HeroText({ touch }: { touch: Point }) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const { width } = useWindowDimensions()
  const group = useSharedValue({ x: 0, y: 0 })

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
  const start = t('heroStart').trim()
  const highlight = t('heroHighlight')
  const second = t('heroSecond')
  const words = (text: string, style: PressTextStyle) =>
    text.split(' ').map((word, index) => (
      <PressWord
        // biome-ignore lint/suspicious/noArrayIndexKey: the words never reorder
        key={`${index}-${word}`}
        word={word}
        text={style}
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
      <PressLine touch={touch} group={group} gap={size * 0.25} label={`${start} ${highlight}`}>
        {words(start, heading)}
        {words(highlight, accent)}
      </PressLine>
      <PressLine touch={touch} group={group} gap={size * 0.25} label={second}>
        {words(second, heading)}
      </PressLine>
    </View>
  )
}

const styles = StyleSheet.create({
  group: { alignItems: 'center', alignSelf: 'stretch' },
  line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
})

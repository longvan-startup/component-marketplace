/** Makers of Luva UI drawn with 14,583 grains of sand that scatter under a finger. */
import {
  Canvas,
  Group,
  Picture,
  RadialGradient,
  Rect,
  Skia,
  type SkPicture,
  vec,
} from '@shopify/react-native-skia'
import { useState } from 'react'
import { type GestureResponderEvent, Linking, Pressable, StyleSheet, View } from 'react-native'
import { useDerivedValue } from 'react-native-reanimated'

import { useSectionView } from '../../../effects/in-view'
import type { TranslationKey } from '../../../i18n/dictionary'
import { useLocale } from '../../../i18n/locale-context'
import { SHADOW } from '../../../theme/shadows'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { PAPER, PAPER_STOPS, SAND, type SandPalette } from './sand/sand-data'
import { useSand } from './sand/use-sand'

const MODES: readonly { id: SandPalette; label: TranslationKey }[] = [
  { id: 'photo', label: 'sandPhoto' },
  { id: 'violet', label: 'sandViolet' },
  { id: 'gold', label: 'sandGold' },
]
const MAKERS = [
  { name: 'Đào Dũng Văn', handle: 'DaoDungVan', role: 'Frontend · Motion · Design Systems' },
  {
    name: 'Nguyễn Tư Minh Long',
    handle: 'NguyenTuMinhLong',
    role: 'Backend · Database · Architecture',
  },
] as const

function emptyPicture(): SkPicture {
  const recorder = Skia.PictureRecorder()
  recorder.beginRecording(Skia.XYWHRect(0, 0, 1, 1))
  return recorder.finishRecordingAsPicture()
}
const EMPTY = emptyPicture()

export function SandPortraits() {
  const { palette, resolved } = useTheme()
  const { t } = useLocale()
  const { near, onScreen } = useSectionView()
  const [mode, setMode] = useState<SandPalette>('photo')
  const [width, setWidth] = useState(0)
  const light = resolved === 'light'
  const sand = useSand(near, onScreen, mode, light)
  const picture = useDerivedValue(() => sand.picture.value ?? EMPTY)
  const scale = width / SAND.width

  const onTouch = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent
    if (scale > 0) sand.press(locationX / scale, locationY / scale)
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.heading, { color: palette.foreground }]}>
        {t('sandTitle')}
      </Text>
      <View style={styles.controls}>
        {MODES.map((entry) => {
          const active = entry.id === mode
          return (
            <ScalePressable
              key={entry.id}
              onPress={() => setMode(entry.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? palette.primaryForeground : palette.foreground },
                ]}
              >
                {t(entry.label)}
              </Text>
            </ScalePressable>
          )
        })}
        <ScalePressable
          onPress={sand.blow}
          disabled={!sand.ready}
          accessibilityRole="button"
          style={[styles.chip, { backgroundColor: palette.muted, borderColor: palette.border }]}
        >
          <Text style={[styles.chipText, { color: palette.foreground }]}>{t('sandDisperse')}</Text>
        </ScalePressable>
      </View>

      <View
        style={[styles.frame, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('sandCanvasLabel')}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          onTouchStart={onTouch}
          onTouchMove={onTouch}
          onTouchEnd={sand.release}
          onTouchCancel={sand.release}
          style={styles.stage}
        >
          <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Group transform={[{ scale }]}>
              <Rect x={0} y={0} width={SAND.width} height={SAND.height}>
                <RadialGradient
                  c={vec(SAND.width / 2, SAND.height * 0.45)}
                  r={SAND.width / 1.7}
                  colors={light ? PAPER.light : PAPER.dark}
                  positions={PAPER_STOPS}
                />
              </Rect>
              <Picture picture={picture} />
            </Group>
          </Canvas>
          {sand.ready ? null : (
            <View pointerEvents="none" style={styles.loading}>
              <Text style={[styles.loadingText, { color: palette.mutedForeground }]}>
                {t('sandLoading')}
              </Text>
            </View>
          )}
        </View>
        <View style={[styles.makers, { borderTopColor: palette.border }]}>
          {MAKERS.map((maker) => (
            <View key={maker.handle} style={styles.maker}>
              <View style={styles.makerRow}>
                <Text style={[styles.makerName, { color: palette.foreground }]}>{maker.name}</Text>
                <Pressable
                  accessibilityRole="link"
                  style={styles.handle}
                  onPress={() => Linking.openURL(`https://github.com/${maker.handle}`)}
                >
                  <Text style={[styles.mono, { color: palette.mutedForeground }]}>
                    @{maker.handle}
                  </Text>
                </Pressable>
              </View>
              <Text style={[styles.mono, { color: palette.primary }]}>{maker.role}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  heading: { fontSize: 24, lineHeight: 32, fontWeight: '600', letterSpacing: -0.6 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  frame: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    boxShadow: SHADOW.lg,
  },
  stage: { width: '100%', aspectRatio: SAND.width / SAND.height },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 14, lineHeight: 20 },
  makers: { borderTopWidth: 1, paddingHorizontal: 20, paddingVertical: 16, gap: 16 },
  maker: { gap: 2 },
  makerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
  makerName: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  handle: { minHeight: 44, justifyContent: 'center' },
  mono: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
})

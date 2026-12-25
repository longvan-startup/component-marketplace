/** The round cropper: the photo opens out of the centre while its edge draws itself in. */
import { type ReactNode, type RefObject, useEffect, useImperativeHandle, useMemo } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import type { PickedPhoto } from '../../../../data/account/photo'
import { cubicInOut, quartOut } from '../../../../effects/timeline'
import { account } from '../../../../i18n/account/account'
import { useLocale } from '../../../../i18n/locale-context'
import { alpha } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { Text } from '../../../../ui/typography/text'
import { type CropState, coverScale, zoomProgress } from './crop-math'
import { CROP_DIAMETER, CROP_STAGE, CropOverlay } from './crop-overlay'
import { type CropControl, useCropGestures } from './use-crop-gestures'
import { ZoomSlider } from './zoom-slider'

const PREVIEW = 48

/** Reads how the photo is framed at this moment. */
export type ReadCrop = () => CropState
/* CSS circle(150%) of the stage */
const FULL = CROP_STAGE * 1.5

export function AvatarCropper({
  photo,
  cropRef,
  onPickAnother,
}: {
  photo: PickedPhoto
  cropRef: RefObject<ReadCrop | null>
  onPickAnother: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = account[locale]
  const reduced = useReducedMotion()
  const size = useMemo(() => ({ width: photo.width, height: photo.height }), [photo])
  const crop = useCropGestures(size, CROP_DIAMETER, CROP_STAGE)
  const { control, flashGrid } = crop
  useImperativeHandle(
    cropRef,
    () => () => ({ scale: control.scale.value, x: control.x.value, y: control.y.value }),
    [control],
  )
  const opened = useSharedValue(reduced ? 1 : 0)
  const drawn = useSharedValue(reduced ? 1 : 0)
  /* the photo opens only once it is decoded, or an empty circle would open */
  const open = () => {
    opened.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.exp) })
    drawn.value = withDelay(150, withTiming(1, { duration: 900, easing: cubicInOut }))
    flashGrid()
  }

  const progress = useDerivedValue(() => zoomProgress(control.scale.value, size, CROP_DIAMETER))
  const window = useAnimatedStyle(() => {
    const side = 2 * FULL * opened.value
    const left = 1 - opened.value
    return {
      width: side,
      height: side,
      borderRadius: side / 2,
      filter: left > 0.01 ? [{ blur: 14 * left }] : [],
      transform: [{ scale: 1 + 0.12 * left }],
    }
  })

  return (
    <View style={styles.cropper}>
      <GestureDetector gesture={crop.gesture}>
        <View
          collapsable={false}
          accessible
          accessibilityLabel={m.avatarCropLabel}
          style={[styles.stage, { backgroundColor: palette.muted }]}
        >
          <Animated.View style={[styles.window, window]}>
            <CropImage photo={photo} control={control} ratio={1} onLoad={open} />
          </Animated.View>
          <CropOverlay grid={control.grid} drawn={drawn} />
        </View>
      </GestureDetector>
      <Rising index={0}>
        <View style={styles.tools}>
          <View
            accessible
            accessibilityLabel={m.avatarPreview}
            style={[styles.ring, { boxShadow: `0 0 0 2px ${alpha(palette.primary, 0.4)}` }]}
          >
            <View style={[styles.preview, { backgroundColor: palette.muted }]}>
              <CropImage photo={photo} control={control} ratio={PREVIEW / CROP_DIAMETER} />
            </View>
          </View>
          <ZoomSlider label={m.avatarZoom} progress={progress} onZoom={crop.setZoom} />
        </View>
      </Rising>
      <Rising index={1}>
        <Text
          accessibilityRole="button"
          onPress={onPickAnother}
          style={[styles.another, { color: palette.primary }]}
        >
          {m.avatarPickAnother}
        </Text>
      </Rising>
    </View>
  )
}

/** The photo as the circle frames it, drawn `ratio` times the stage size. */
function CropImage({
  photo,
  control,
  ratio,
  onLoad,
}: {
  photo: PickedPhoto
  control: CropControl
  ratio: number
  onLoad?: () => void
}) {
  const cover = coverScale(photo, CROP_DIAMETER)
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: control.x.value * ratio },
      { translateY: control.y.value * ratio },
      { scale: control.scale.value / cover },
    ],
  }))
  const width = photo.width * cover * ratio
  const height = photo.height * cover * ratio
  return (
    <Animated.View style={[{ width, height }, style]}>
      <Image
        source={{ uri: photo.uri }}
        fadeDuration={0}
        onLoad={onLoad}
        style={{ width, height }}
      />
    </Animated.View>
  )
}

function Rising({ index, children }: { index: number; children: ReactNode }) {
  const reduced = useReducedMotion()
  const shown = useSharedValue(reduced ? 1 : 0)
  useEffect(() => {
    shown.value = withDelay(350 + index * 80, withTiming(1, { duration: 500, easing: quartOut }))
  }, [index, shown])
  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: 10 * (1 - shown.value) }],
  }))
  return <Animated.View style={style}>{children}</Animated.View>
}

const styles = StyleSheet.create({
  cropper: { alignItems: 'center', gap: 20 },
  stage: {
    width: CROP_STAGE,
    height: CROP_STAGE,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  window: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tools: { width: CROP_STAGE, flexDirection: 'row', alignItems: 'center', gap: 16 },
  ring: { borderRadius: PREVIEW / 2 },
  preview: {
    width: PREVIEW,
    height: PREVIEW,
    borderRadius: PREVIEW / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  another: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
})

/** The portal: a dashed ring and a halo of dots turn around it, and a light follows the finger. */
import type { ReactNode } from 'react'
import { type GestureResponderEvent, StyleSheet, View } from 'react-native'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated'

import { quartOut, segment, sineInOut, yoyo } from '../../../effects/timeline'
import { useClock } from '../../../effects/use-clock'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { StrokeIcon } from '../../../ui/stroke-icon'
import { Text } from '../../../ui/typography/text'
import { PORTAL, PortalRings } from './portal-rings'

export function AvatarDropzone({
  problem,
  onBrowse,
}: {
  problem: string | null
  onBrowse: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = account[locale]
  const clock = useClock(true)
  const touch = useSharedValue({ x: PORTAL / 2, y: PORTAL / 2 })
  const muted = { color: palette.mutedForeground }
  const follow = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent
    touch.value = { x: locationX, y: locationY }
  }
  const bob = useAnimatedStyle(() => ({
    transform: [{ translateY: -4 * sineInOut(yoyo(clock.value, 1.4)) }],
  }))

  return (
    <View style={styles.zone}>
      <View style={styles.portal}>
        <PortalRings clock={clock} touch={touch} />
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.core,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              boxShadow: `0 18px 50px -20px ${palette.primary}`,
            },
          ]}
        >
          <Animated.View
            style={[styles.icon, { backgroundColor: alpha(palette.primary, 0.12) }, bob]}
          >
            <StrokeIcon name="upload" color={palette.primary} />
          </Animated.View>
          <Text style={[styles.drop, { color: palette.foreground }]}>{m.avatarDrop}</Text>
        </View>
        <View
          style={StyleSheet.absoluteFill}
          onTouchStart={follow}
          onTouchMove={follow}
          onTouchEnd={onBrowse}
        />
      </View>
      <Rising clock={clock} index={0}>
        <Text style={[styles.or, muted]}>{m.avatarOr}</Text>
      </Rising>
      <Rising clock={clock} index={1}>
        <Button
          variant="secondary"
          label={m.avatarBrowse}
          onPress={onBrowse}
          style={styles.browse}
        />
      </Rising>
      <Rising clock={clock} index={2}>
        <Text style={[styles.hint, muted]}>{m.avatarHint}</Text>
      </Rising>
      {problem ? (
        <Text accessibilityRole="alert" style={[styles.problem, { color: palette.danger }]}>
          {problem}
        </Text>
      ) : null}
    </View>
  )
}

function Rising({
  clock,
  index,
  children,
}: {
  clock: SharedValue<number>
  index: number
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  const style = useAnimatedStyle(() => {
    const p = reduced ? 1 : quartOut(segment(clock.value, 0.1 + index * 0.08, 0.6))
    return { opacity: p, transform: [{ translateY: 12 * (1 - p) }] }
  })
  return <Animated.View style={style}>{children}</Animated.View>
}

const styles = StyleSheet.create({
  zone: { alignItems: 'center', gap: 20, paddingVertical: 8 },
  portal: { width: PORTAL, height: PORTAL },
  core: {
    position: 'absolute',
    top: 42,
    right: 42,
    bottom: 42,
    left: 42,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: PORTAL / 2,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drop: { fontSize: 14, lineHeight: 20, fontWeight: '500', textAlign: 'center' },
  or: { fontSize: 12, lineHeight: 16, letterSpacing: 2.4, textTransform: 'uppercase' },
  browse: { height: 44 },
  hint: { fontSize: 12, lineHeight: 16, textAlign: 'center' },
  problem: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
})

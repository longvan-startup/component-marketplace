/** A page above the tabs: slides in under the shared header and ends with the footer. */
import { type ReactNode, useEffect, useRef } from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  Easing,
  type SharedValue,
  SlideInRight,
  SlideOutRight,
  useAnimatedScrollHandler,
} from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'

import { ScrollProvider } from '../../effects/in-view'
import { useNav } from '../../shell/nav/nav-context'
import { useEdgeBack } from '../../shell/nav/use-edge-back'
import { useTheme } from '../../theme/theme-context'
import { Footer } from '../../ui/footer/footer'
import { useHeaderHeight } from '../../ui/header/top-bar'
import { useKeyboardHeight } from '../../ui/use-keyboard-height'
import { useRevealInput } from '../../ui/use-reveal-input'

const EASE = Easing.bezier(0.23, 1, 0.32, 1)

export function PageScreen({
  scrollY,
  anchor = null,
  footer = true,
  children,
}: {
  scrollY: SharedValue<number>
  /** jumps to this offset; a new object jumps again */
  anchor?: { y: number } | null
  /** the community pages have none */
  footer?: boolean
  children: ReactNode
}) {
  const { palette } = useTheme()
  const { back } = useNav()
  const edge = useEdgeBack()
  const top = useHeaderHeight()
  const { height } = useSafeAreaFrame()
  const keyboard = useKeyboardHeight()
  const scroll = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null)
  useRevealInput(scroll, keyboard)
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
  })

  useEffect(() => {
    scrollY.value = 0
  }, [scrollY])
  useEffect(() => {
    if (!anchor) return
    scroll.current?.scrollTo({ y: anchor.y, animated: false })
    /* a jump sends no scroll event, and the header needs its new offset */
    scrollY.value = anchor.y
  }, [anchor, scrollY])
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back()
      return true
    })
    return () => subscription.remove()
  }, [back])

  return (
    <Animated.View
      entering={SlideInRight.duration(320).easing(EASE)}
      exiting={SlideOutRight.duration(220)}
      accessibilityViewIsModal
      style={[StyleSheet.absoluteFill, styles.page]}
    >
      <GestureDetector gesture={edge.gesture}>
        <Animated.View
          style={[styles.fill, { backgroundColor: palette.background }, edge.dragStyle]}
        >
          <ScrollProvider value={scrollY}>
            <Animated.ScrollView
              ref={scroll}
              onScroll={onScroll}
              scrollEventThrottle={16}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingTop: top, paddingBottom: keyboard }}
            >
              <View style={{ minHeight: height - top }}>{children}</View>
              {footer ? <Footer /> : null}
            </Animated.ScrollView>
          </ScrollProvider>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  )
}

const styles = StyleSheet.create({ page: { zIndex: 40, elevation: 40 }, fill: { flex: 1 } })

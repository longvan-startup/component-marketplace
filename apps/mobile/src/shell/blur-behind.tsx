/** Blurs the app under an open popup, like the web's backdrop filter. */
import { createContext, type ReactNode, useContext, useEffect } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'

const BlurContext = createContext<SharedValue<number> | null>(null)

/** Radius of the blur, shared by the stage and the popups over it. */
export function BlurProvider({ children }: { children: ReactNode }) {
  const radius = useSharedValue(0)
  return <BlurContext.Provider value={radius}>{children}</BlurContext.Provider>
}

/** Holds what the popups cover, so the popups themselves have to sit outside it. */
export function BlurStage({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const radius = useContext(BlurContext)
  const blur = useAnimatedStyle(() => {
    const value = radius?.value ?? 0
    return { filter: value > 0.05 ? [{ blur: value }] : [] }
  })
  return <Animated.View style={[style, blur]}>{children}</Animated.View>
}

/**
 * Blurs the app while the calling popup is on screen.
 * @param size blur of the open popup
 * @param progress entrance of the popup, 0 to 1
 */
export function useBlurBehind(size: number, progress: SharedValue<number>): void {
  const radius = useContext(BlurContext)
  useAnimatedReaction(
    () => progress.value,
    (shown) => {
      if (radius) radius.value = size * shown
    },
  )
  useEffect(
    () => () => {
      if (radius) radius.value = 0
    },
    [radius],
  )
}

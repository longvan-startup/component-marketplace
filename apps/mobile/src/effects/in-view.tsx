/**
 * Scroll-driven visibility, the native stand-in for IntersectionObserver.
 * Sections must be direct children of the scroll content.
 */
import { createContext, type ReactNode, useContext, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import { type SharedValue, useAnimatedReaction, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'

interface SectionView {
  /** within 400px of the screen at least once, for lazy loading */
  near: boolean
  /** any part of the section is on screen (40px margin, like the web gate) */
  onScreen: boolean
  /** at least 30% was seen since the section last left the screen */
  revealed: boolean
  /** section top in scroll-content px */
  top: SharedValue<number>
  height: SharedValue<number>
}

const ScrollContext = createContext<SharedValue<number> | null>(null)
const SectionContext = createContext<SectionView | null>(null)
const MARGIN = 40
const REVEAL_RATIO = 0.3
const NEAR_MARGIN = 400

export const ScrollProvider = ScrollContext.Provider

export function useScrollY(): SharedValue<number> {
  const scroll = useContext(ScrollContext)
  if (!scroll) throw new Error('useScrollY needs a ScrollProvider')
  return scroll
}

export function InViewSection({
  children,
  style,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const scrollY = useScrollY()
  const { height: viewport } = useSafeAreaFrame()
  const top = useSharedValue(-1)
  const height = useSharedValue(0)
  const [near, setNear] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [revealed, setRevealed] = useState(false)

  useAnimatedReaction(
    () => {
      if (top.value < 0 || height.value === 0) return -1
      const start = top.value - scrollY.value
      const seen = Math.min(viewport, start + height.value) - Math.max(0, start)
      const needed = Math.min(height.value, viewport) * REVEAL_RATIO
      if (seen >= needed) return 2
      if (seen > -MARGIN) return 1
      return seen > -NEAR_MARGIN ? 0 : -1
    },
    (state, previous) => {
      if (state === previous) return
      if (state >= 0) scheduleOnRN(setNear, true)
      scheduleOnRN(setOnScreen, state > 0)
      if (state !== 1) scheduleOnRN(setRevealed, state === 2)
    },
  )

  return (
    <SectionContext.Provider value={{ near, onScreen, revealed, top, height }}>
      <View
        style={style}
        onLayout={(event) => {
          top.value = event.nativeEvent.layout.y
          height.value = event.nativeEvent.layout.height
        }}
      >
        {children}
      </View>
    </SectionContext.Provider>
  )
}

export function useSectionView(): SectionView {
  const section = useContext(SectionContext)
  if (!section) throw new Error('useSectionView needs an InViewSection')
  return section
}

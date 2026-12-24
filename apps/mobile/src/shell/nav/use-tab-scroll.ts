/** Scroll of a tab: feeds the header, and goes back to the top when the tab is opened again. */
import { useEffect, useRef } from 'react'
import type Animated from 'react-native-reanimated'
import { type SharedValue, useAnimatedScrollHandler } from 'react-native-reanimated'

import { useNav } from './nav-context'

export function useTabScroll(scrollY: SharedValue<number>) {
  const { visit } = useNav()
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null)
  const lastVisit = useRef(visit)
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
  })
  useEffect(() => {
    if (lastVisit.current === visit) return
    lastVisit.current = visit
    ref.current?.scrollTo({ y: 0, animated: false })
  }, [visit])
  return { ref, onScroll, scrollEventThrottle: 16 }
}

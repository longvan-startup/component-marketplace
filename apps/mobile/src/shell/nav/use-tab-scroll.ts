/** Scroll of a tab: feeds the bars, and goes back to the top when the tab is opened again. */
import { useEffect, useRef } from 'react'
import type Animated from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'

import { useChromeScroll } from '../chrome-context'
import { useNav } from './nav-context'

export function useTabScroll(scrollY: SharedValue<number>) {
  const { visit } = useNav()
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null)
  const lastVisit = useRef(visit)
  const scroll = useChromeScroll(scrollY)
  useEffect(() => {
    if (lastVisit.current === visit) return
    lastVisit.current = visit
    ref.current?.scrollTo({ y: 0, animated: false })
  }, [visit])
  return { ref, ...scroll }
}

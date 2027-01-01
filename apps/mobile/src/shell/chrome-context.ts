/**
 * The bars around a tab. Both slide away while reading down and come back on the
 * first move up; the tab bar also waits at the end of a tab, where the next step is.
 */
import { createContext, useContext, useMemo } from 'react'
import {
  Easing,
  type SharedValue,
  useAnimatedScrollHandler,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

export const BAR_SLIDE = { duration: 350, easing: Easing.out(Easing.cubic) }
const END_PX = 48

interface Chrome {
  /** 1 once the reader scrolls down, 0 after a move up or near the top */
  away: SharedValue<number>
  atEnd: SharedValue<boolean>
  /** 0 with the tab bar in place, 1 with it below the screen */
  tuck: SharedValue<number>
}

const ChromeContext = createContext<Chrome | null>(null)
export const ChromeProvider = ChromeContext.Provider

export function useChromeState(): Chrome {
  const reduced = useReducedMotion()
  const away = useSharedValue(0)
  const atEnd = useSharedValue(false)
  const tuck = useDerivedValue<number>(() => {
    const to = away.value === 1 && !atEnd.value ? 1 : 0
    return reduced ? to : withTiming(to, BAR_SLIDE)
  })
  return useMemo(() => ({ away, atEnd, tuck }), [away, atEnd, tuck])
}

export function useChrome(): Chrome {
  const chrome = useContext(ChromeContext)
  if (!chrome) throw new Error('useChrome needs a ChromeProvider')
  return chrome
}

/** Scroll props of a tab's list: its offset drives both bars. */
export function useChromeScroll(scrollY: SharedValue<number>) {
  const { atEnd } = useChrome()
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
    atEnd.value =
      event.contentOffset.y + event.layoutMeasurement.height > event.contentSize.height - END_PX
  })
  return { onScroll, scrollEventThrottle: 16 }
}

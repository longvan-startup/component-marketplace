import { PixelRatio, Platform } from 'react-native'

import { nearestPixelSize } from './font-size'

/**
 * Size and tracking for text drawn one letter per view. Android rounds each
 * letter up to a whole pixel, half a pixel too wide on average, so the tracking
 * gives that back and a line ends up as wide as on the web.
 */
export function letterMetrics(size: number, tracking: number) {
  if (Platform.OS !== 'android') return { fontSize: size, marginRight: tracking }
  const scale = PixelRatio.get()
  return { fontSize: nearestPixelSize(size, scale), marginRight: tracking - 0.5 / scale }
}

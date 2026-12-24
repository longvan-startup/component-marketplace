import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'
import { initialWindowMetrics } from 'react-native-safe-area-context'

/**
 * Android leaves the navigation bar out of the height it reports. The live inset
 * cannot stand in for it: it grows to the keyboard's own height once that is open.
 */
const NAV_BAR = Platform.OS === 'android' ? (initialWindowMetrics?.insets.bottom ?? 0) : 0

/** Height the soft keyboard covers from the bottom of the screen, 0 while it is closed. */
export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', (event) =>
      setHeight(event.endCoordinates.height + NAV_BAR),
    )
    const hidden = Keyboard.addListener('keyboardDidHide', () => setHeight(0))
    return () => {
      shown.remove()
      hidden.remove()
    }
  }, [])
  return height
}

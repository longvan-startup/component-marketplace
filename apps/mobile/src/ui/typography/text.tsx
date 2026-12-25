/**
 * Text in Inter, the web's font. Each weight is its own font file, so the
 * weight in the style picks the family. A nested Text without a weight keeps
 * its parent's font, and an explicit fontFamily always wins.
 */
import { createContext, useContext } from 'react'
import {
  Text as NativeText,
  PixelRatio,
  Platform,
  StyleSheet,
  type TextProps,
  type TextStyle,
} from 'react-native'

import { nearestPixelSize, roundingTracking } from './font-size'
import { resolveInterFamily } from './inter-family'

const NestedContext = createContext(false)

function pixelSize({ fontSize: size, lineHeight, letterSpacing: tracking = 0 }: TextStyle = {}) {
  if (size === undefined || Platform.OS !== 'android') return null
  const scale = PixelRatio.get() * PixelRatio.getFontScale()
  const fontSize = nearestPixelSize(size, scale)
  return {
    fontSize,
    letterSpacing: tracking + roundingTracking(size, fontSize),
    lineHeight: lineHeight && nearestPixelSize(lineHeight, scale),
  }
}

export function Text({ style, children, ...rest }: TextProps) {
  const nested = useContext(NestedContext)
  const flat = StyleSheet.flatten(style)
  const family = flat?.fontFamily ? null : resolveInterFamily(flat?.fontWeight, nested)
  return (
    <NativeText
      /* browsers fill each line in turn; the Android default evens lines out */
      textBreakStrategy="simple"
      {...rest}
      style={[
        style,
        family ? { fontFamily: family, fontWeight: 'normal' } : null,
        pixelSize(flat ?? undefined),
      ]}
    >
      <NestedContext.Provider value={true}>{children}</NestedContext.Provider>
    </NativeText>
  )
}

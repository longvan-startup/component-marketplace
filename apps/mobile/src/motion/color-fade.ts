/** The web's transition-colors: a colour change takes 150 ms instead of jumping. */
import type { ViewStyle } from 'react-native'
import { cubicBezier } from 'react-native-reanimated'

/* Reanimated reads these CSS names on its own components; ViewStyle lacks them */
export const COLOR_FADE = {
  transitionProperty: ['backgroundColor', 'borderColor'],
  transitionDuration: 150,
  transitionTimingFunction: cubicBezier(0.4, 0, 0.2, 1),
} as ViewStyle

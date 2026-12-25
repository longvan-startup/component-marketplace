/** The Tailwind shadow scale the web uses, as React Native `boxShadow` values. */
import { alpha, BLACK } from './scale'

const INK = alpha(BLACK, 0.1)

export const SHADOW = {
  xs: `0px 1px 2px 0px ${alpha(BLACK, 0.05)}`,
  sm: `0px 1px 3px 0px ${INK}, 0px 1px 2px -1px ${INK}`,
  md: `0px 4px 6px -1px ${INK}, 0px 2px 4px -2px ${INK}`,
  lg: `0px 10px 15px -3px ${INK}, 0px 4px 6px -4px ${INK}`,
  xl: `0px 20px 25px -5px ${INK}, 0px 8px 10px -6px ${INK}`,
} as const

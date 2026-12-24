/** Icons of the shell and the controls, drawn from the web's own paths. */
import { Feather } from '@expo/vector-icons'
import Svg, { Path } from 'react-native-svg'

import { ICON_SHAPES } from './icon-shapes'

/* the bottom tabs exist only in the app, so these have no drawing on the web */
const TAB_ICONS = { explore: 'compass', catalog: 'grid', community: 'message-square' } as const

export type IconName = keyof typeof ICON_SHAPES | keyof typeof TAB_ICONS

const isTab = (name: IconName): name is keyof typeof TAB_ICONS => name in TAB_ICONS

export function LuvaIcon({
  name,
  color,
  size = 20,
}: {
  name: IconName
  color: string
  size?: number
}) {
  if (isTab(name)) return <Feather name={TAB_ICONS[name]} size={size} color={color} />
  const { box, d, ...shape } = ICON_SHAPES[name]
  const line = 'line' in shape ? shape.line : 0
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} pointerEvents="none">
      <Path
        d={d}
        fill={line && !('solid' in shape) ? 'none' : color}
        stroke={line ? color : 'none'}
        strokeWidth={line}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

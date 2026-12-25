/** Line icons of the account pages, drawn on the web's 20px grid. */
import Svg, { Path } from 'react-native-svg'

const SHAPES = {
  shield:
    'M10 2.5 4 4.75v4.6c0 3.7 2.55 6.6 6 7.9 3.45-1.3 6-4.2 6-7.9v-4.6L10 2.5Z M7.4 10l1.8 1.8 3.4-3.6',
  key: 'M10.5 12.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0Z M9.5 10l6.5-6.5M13.5 6l2 2M11.75 7.75l1.5 1.5',
  devices:
    'M4 4h8a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-8a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4 4Z M5.5 15h5M8 12v3 M15 7.5h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z',
  code: 'M7 6 3 10l4 4M13 6l4 4-4 4M11 4.5l-2 11',
  upload: 'M10 13V3.5m0 0L6.5 7M10 3.5 13.5 7 M3.5 12.5v2a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-2',
  trash: 'M4 6h12M8 6V4.5h4V6m-6.5 0 .7 9.1a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4L14.5 6',
  card: 'M4 4.5h12A1.5 1.5 0 0 1 17.5 6v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 14V6A1.5 1.5 0 0 1 4 4.5Z M2.5 8.25h15M5.5 12.25h3',
  check: 'm4.5 10.5 3.5 3.5 7.5-8',
} as const

export type StrokeIconName = keyof typeof SHAPES

export function StrokeIcon({
  name,
  color,
  size = 20,
}: {
  name: StrokeIconName
  color: string
  size?: number
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" pointerEvents="none">
      <Path
        d={SHAPES[name]}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

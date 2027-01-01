/** Line icons of the community pages, on the web's 24px grid. */
import Svg, { Path } from 'react-native-svg'

const SHAPES = {
  hash: ['M4 9h16M4 15h16M10 3 8 21M16 3l-2 18', 2.1],
  forum: ['M21 12a8 8 0 0 1-8 8H7l-4 3 1.2-4.6A8 8 0 1 1 21 12Z M8.5 11.5h7M8.5 15h4.5', 1.9],
  menu: ['M4 7h16M4 12h16M4 17h12', 2],
  people: [
    'M9 4.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7Z M2.5 19.5a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6.5 6.5 0 0 1 3.5 5.5',
    1.8,
  ],
  plus: ['M12 5v14M5 12h14', 2.2],
  send: ['M22 2 11 13M22 2l-7 20-4-9-9-4Z', 2],
  search: ['M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z M20 20l-3.5-3.5', 2],
  close: ['M18 6 6 18M6 6l12 12', 2],
  megaphone: ['M3 11l18-5v12L3 13v-2Z M11.6 16.8a3 3 0 1 1-5.8-1.6', 2],
  thumb: [
    'M7 10v11M15 6l-1 4h5.5a2 2 0 0 1 1.9 2.6l-2.2 7a2 2 0 0 1-1.9 1.4H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 10h3l4.5-7.5A3 3 0 0 1 15 6Z',
    1.8,
  ],
  picture: [
    'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z M8.5 8a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3Z M4 17l4.5-4 3.5 3 4-4.5 5 5',
    1.8,
  ],
  smile: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z M8 14a4.6 4.6 0 0 0 8 0M9 9.5h.01M15 9.5h.01', 1.8],
  'chevron-down': ['M6 9l6 6 6-6', 2.4],
  'chevron-left': ['M15 18l-6-6 6-6', 2.2],
  check: ['M20 6 9 17l-5-5', 3],
} as const satisfies Record<string, readonly [path: string, strokeWidth: number]>

export function HubIcon({
  name,
  color,
  size,
}: {
  name: keyof typeof SHAPES
  color: string
  size: number
}) {
  const [path, strokeWidth] = SHAPES[name]
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" pointerEvents="none">
      <Path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

/** Large drawings of the three Why cards. */
import {
  Circle,
  DashPathEffect,
  Group,
  LinearGradient,
  Path,
  RoundedRect,
  rect,
  Text as SkiaText,
  useFont,
  vec,
} from '@shopify/react-native-skia'
import { interpolateColor, useDerivedValue, useReducedMotion } from 'react-native-reanimated'

import { cubicInOut, sineInOut, yoyo } from '../../../../effects/timeline'
import { buildTrack, sample } from '../../../../effects/tracks'
import { VIOLET, WHITE } from '../../../../theme/scale'
import { Bar, INK, LILAC, radians, Scene, type SceneProps, Shadow, SOFT } from './scene'

const LICENSE_CYCLE = 3 + 0.7
const PACKET = {
  x: buildTrack(-112, [
    { at: 0, duration: 0.5, to: -96, ease: 'back', overshoot: 1.8 },
    { at: 0.75, duration: 0.8, to: 0, ease: 'cubicInOut' },
  ]),
  y: buildTrack(-146, [
    { at: 0, duration: 0.5, to: -160, ease: 'back', overshoot: 1.8 },
    { at: 0.75, duration: 0.8, to: 0, ease: 'cubicIn' },
  ]),
  scale: buildTrack(0.6, [
    { at: 0, duration: 0.5, to: 1, ease: 'back', overshoot: 1.8 },
    { at: 2.7, duration: 0.3, to: 0.8 },
  ]),
  opacity: buildTrack(0, [
    { at: 0, duration: 0.3, to: 1 },
    { at: 2.7, duration: 0.3, to: 0 },
  ]),
}
const SLOT = buildTrack(1, [
  { at: 1.52, duration: 0.16, to: 1.06 },
  { at: 1.68, duration: 0.16, to: 1, ease: 'in' },
])

export function LicenseScene({ clock }: SceneProps) {
  /* the packet lies in its slot when nothing moves */
  const still = useReducedMotion() ? 2 : 0
  const packet = useDerivedValue(() => {
    const t = (clock.value + still) % LICENSE_CYCLE
    return [
      { translateX: sample(PACKET.x, t) },
      { translateY: sample(PACKET.y, t) },
      { scale: sample(PACKET.scale, t) },
    ]
  })
  const opacity = useDerivedValue(() =>
    sample(PACKET.opacity, (clock.value + still) % LICENSE_CYCLE),
  )
  const slot = useDerivedValue(() => [
    { scale: sample(SLOT, (clock.value + still) % LICENSE_CYCLE) },
  ])
  return (
    <Scene height={350}>
      <RoundedRect x={26} y={8} width={232} height={182} r={24} color={WHITE} opacity={0.1} />
      <Bar x={50} y={38} width={86} color={SOFT} />
      <Bar x={74} y={70} width={144} color={WHITE} opacity={0.45} />
      <Bar x={74} y={102} width={100} color={LILAC} />
      <Bar x={50} y={134} width={62} color={WHITE} opacity={0.3} />
      <Group origin={vec(242, 273)} transform={slot}>
        <RoundedRect x={152} y={204} width={180} height={138} r={24} color={WHITE} opacity={0.05} />
        <RoundedRect
          x={153}
          y={205}
          width={178}
          height={136}
          r={23}
          style="stroke"
          strokeWidth={2}
          color={SOFT}
        >
          <DashPathEffect intervals={[8, 7]} />
        </RoundedRect>
      </Group>
      <Group origin={vec(242, 273)} transform={packet} opacity={opacity}>
        <RoundedRect x={203} y={234} width={78} height={78} r={22}>
          <LinearGradient start={vec(203, 234)} end={vec(281, 312)} colors={[LILAC, VIOLET[600]]} />
        </RoundedRect>
        <Path
          path="M229 262L218 273L229 284M255 262L266 273L255 284M246 256L238 290"
          style="stroke"
          strokeWidth={4}
          strokeCap="round"
          strokeJoin="round"
          color={WHITE}
        />
      </Group>
    </Scene>
  )
}

/** One axis of a cubic curve at `t`. */
function bezier(a: number, b: number, c: number, d: number, t: number): number {
  'worklet'
  const u = 1 - t
  return u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d
}

export function CurveScene({ clock }: SceneProps) {
  const ride = useDerivedValue(() => {
    const t = cubicInOut(yoyo(clock.value, 1.7, 0, 0.35))
    return [
      { translateX: bezier(40, 196, 152, 318, t) },
      { translateY: bezier(320, 320, 44, 44, t) },
      { rotate: radians(-10 + 28 * t) },
    ]
  })
  return (
    <Scene height={350}>
      <Path
        path="M40 20V320H336M40 220H336M40 120H336M139 20V320M238 20V320"
        style="stroke"
        strokeWidth={1.5}
        color={WHITE}
        opacity={0.18}
      />
      <Path
        path="M40 320H196M318 44H152"
        style="stroke"
        strokeWidth={2}
        color={WHITE}
        opacity={0.55}
      />
      <Circle cx={196} cy={320} r={8} color={WHITE} />
      <Circle cx={152} cy={44} r={8} color={WHITE} />
      <Path
        path="M40 320C196 320 152 44 318 44"
        style="stroke"
        strokeWidth={7}
        strokeCap="round"
        color={WHITE}
      />
      <Group transform={ride}>
        <Shadow x={-34} y={-34} width={68} height={68} r={19} />
        <RoundedRect x={-34} y={-34} width={68} height={68} r={19} color={WHITE} />
      </Group>
    </Scene>
  )
}

const LANG_CYCLE = 2.85 + 1
/* 0 on VI, 1 on EN */
const LANG = buildTrack(0, [
  { at: 0.8, duration: 0.45, to: 1, ease: 'back', overshoot: 1.6 },
  { at: 2.4, duration: 0.45, to: 0, ease: 'back', overshoot: 1.6 },
])

/* the same little page in both themes; the dark one is cut off at the moving edge */
function Page({ dark }: { dark: boolean }) {
  const ink = dark ? WHITE : INK
  return (
    <>
      <RoundedRect x={26} y={14} width={306} height={234} r={28} color={dark ? INK : WHITE} />
      <RoundedRect x={54} y={42} width={60} height={60} r={18} color={dark ? SOFT : VIOLET[600]} />
      <Bar x={132} y={52} width={126} color={ink} />
      <Bar x={132} y={78} width={82} color={ink} opacity={0.3} />
      <Bar x={54} y={132} width={250} color={ink} opacity={0.3} />
      <Bar x={54} y={160} width={190} color={ink} opacity={0.3} />
    </>
  )
}

export function ThemeScene({ clock }: SceneProps) {
  const font = useFont(require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'), 21)
  const wipe = useDerivedValue(() => rect(26, 0, 70 + 166 * sineInOut(yoyo(clock.value, 2.4)), 350))
  const lang = useDerivedValue(() => sample(LANG, clock.value % LANG_CYCLE))
  const thumb = useDerivedValue(() => 102 + 76 * lang.value)
  const vi = useDerivedValue(() => interpolateColor(lang.value, [0, 1], [INK, WHITE]))
  const en = useDerivedValue(() => interpolateColor(lang.value, [0, 1], [WHITE, INK]))
  const half = (text: string) => (font ? font.measureText(text).width / 2 : 0)
  return (
    <Scene height={350}>
      <Shadow x={26} y={14} width={306} height={234} r={28} />
      <Page dark={false} />
      <Group clip={wipe}>
        <Page dark />
      </Group>
      <RoundedRect x={95} y={210} width={168} height={76} r={38} color={VIOLET[600]} />
      <RoundedRect x={thumb} y={217} width={78} height={62} r={31} color={WHITE} />
      <SkiaText x={141 - half('VI')} y={255} text="VI" font={font} color={vi} />
      <SkiaText x={217 - half('EN')} y={255} text="EN" font={font} color={en} />
    </Scene>
  )
}

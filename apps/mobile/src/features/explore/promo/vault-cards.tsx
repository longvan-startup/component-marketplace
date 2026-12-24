/** The two frosted mini cards that float beside the Pro orb, drawn in Skia. */
import { Group, LinearGradient, RoundedRect, vec } from '@shopify/react-native-skia'

import { alpha, SKY, VIOLET, WHITE, ZINC } from '../../../theme/scale'

const W = 80
const H = 96

function Bar({ x, y, w, h, color }: { x: number; y: number; w: number; h: number; color: string }) {
  return <RoundedRect x={x} y={y} width={w} height={h} r={Math.min(3, h / 2)} color={color} />
}

function Frame({ border }: { border: string }) {
  return (
    <>
      <RoundedRect x={0} y={0} width={W} height={H} r={12} color={alpha(ZINC[900], 0.75)} />
      <RoundedRect
        x={0.5}
        y={0.5}
        width={W - 1}
        height={H - 1}
        r={11.5}
        style="stroke"
        strokeWidth={1}
        color={border}
      />
    </>
  )
}

export function ChartCard() {
  return (
    <Group>
      <Frame border={alpha(WHITE, 0.2)} />
      <Bar x={11} y={11} w={12} h={6} color={alpha(VIOLET[400], 0.8)} />
      <Bar x={27} y={11} w={8} h={6} color={alpha(WHITE, 0.3)} />
      <Bar x={11} y={65} w={10} h={20} color={alpha(VIOLET[500], 0.65)} />
      <Bar x={25} y={53} w={10} h={32} color={alpha(VIOLET[300], 0.8)} />
      <Bar x={39} y={61} w={10} h={24} color={alpha(SKY[300], 0.7)} />
      <Bar x={53} y={69} w={10} h={16} color={alpha(WHITE, 0.35)} />
    </Group>
  )
}

export function PanelCard() {
  return (
    <Group>
      <Frame border={alpha(VIOLET[300], 0.3)} />
      <RoundedRect x={11} y={11} width={58} height={32} r={8}>
        <LinearGradient
          start={vec(11, 11)}
          end={vec(69, 43)}
          colors={[alpha(VIOLET[500], 0.4), alpha(VIOLET[500], 0), alpha(SKY[400], 0.25)]}
        />
      </RoundedRect>
      <RoundedRect
        x={11.5}
        y={11.5}
        width={57}
        height={31}
        r={7.5}
        style="stroke"
        strokeWidth={1}
        color={alpha(WHITE, 0.15)}
      />
      <Bar x={11} y={67} w={58} h={6} color={alpha(WHITE, 0.35)} />
      <Bar x={11} y={79} w={39} h={6} color={alpha(VIOLET[300], 0.6)} />
    </Group>
  )
}

export const VAULT_CARD = { width: W, height: H } as const

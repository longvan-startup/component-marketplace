/** Free and Pro cards with the yearly/monthly switch. Pro wears the VIP motion. */
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { DotBackdrop } from '../../../../effects/dot-backdrop'
import { useSectionView } from '../../../../effects/in-view'
import { useClock } from '../../../../effects/use-clock'
import { VipHalo } from '../../../../effects/vip/vip-halo'
import { VipOverlay } from '../../../../effects/vip/vip-overlay'
import { VipGlow } from '../../../../effects/vip/vip-stage'
import { useLocale } from '../../../../i18n/locale-context'
import { pricingCopy } from '../../../../i18n/pages/pricing'
import { alpha, NIGHT, WHITE, ZINC } from '../../../../theme/scale'
import { SHADOW } from '../../../../theme/shadows'
import { useTheme } from '../../../../theme/theme-context'
import { Text } from '../../../../ui/typography/text'
import { type BillingCycle, BillingSwitch } from './billing-switch'
import { FreeAction, ProAction } from './plan-actions'
import { PointList } from './plan-parts'
import { priceStyles } from './price-styles'
import { ProPrice } from './pro-price'

const RADIUS = 32
const SPARKS = [
  { id: 'a', left: 38, top: 8, size: 14 },
  { id: 'b', left: 62, top: 15, size: 10 },
  { id: 'c', left: 88, top: 30, size: 16 },
  { id: 'd', left: 72, top: 6, size: 8 },
  { id: 'e', left: 92, top: 56, size: 10 },
  { id: 'f', left: 24, top: 5, size: 9 },
  { id: 'g', left: 80, top: 68, size: 13 },
  { id: 'h', left: 55, top: 27, size: 7 },
] as const

function FreeCard() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = pricingCopy[locale]
  const muted = { color: palette.mutedForeground }
  return (
    <View
      style={[
        styles.card,
        styles.free,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={styles.freeHead}>
        <Text style={[styles.plan, { color: palette.foreground }]}>Free</Text>
        <View
          style={[
            styles.badge,
            { backgroundColor: alpha(palette.muted, 0.6), borderColor: palette.border },
          ]}
        >
          <Text style={[styles.badgeText, muted]}>{m.freeBadge}</Text>
        </View>
      </View>
      <View style={[priceStyles.row, styles.freePrice]}>
        <Text style={[priceStyles.price, { color: palette.foreground }]}>{m.freePrice}</Text>
        <Text style={[priceStyles.period, muted]}>{m.freePeriod}</Text>
      </View>
      <Text style={[priceStyles.caption, muted]}>{m.freeCaption}</Text>
      <PointList points={m.freePoints} />
      <View style={styles.action}>
        <FreeAction />
      </View>
    </View>
  )
}

function ProCard({ cycle }: { cycle: BillingCycle }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = pricingCopy[locale]
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const ready = size.width > 0
  return (
    <View
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout
        setSize({ width, height })
      }}
    >
      {ready ? <VipHalo clock={clock} radius={RADIUS} {...size} /> : null}
      <View style={[styles.card, styles.pro]}>
        {ready ? (
          <>
            <VipGlow {...size} />
            <DotBackdrop
              {...size}
              spacing={18}
              radius={1.1}
              color={alpha(WHITE, 0.22)}
              fade="to-bottom"
            />
          </>
        ) : null}
        <View style={styles.proHead}>
          <Text style={[styles.plan, styles.white]}>Pro</Text>
          <View style={[styles.pill, { backgroundColor: palette.primary }]}>
            <Text style={[styles.pillText, { color: palette.primaryForeground }]}>
              {m.proBadge}
            </Text>
          </View>
          <View style={[styles.pill, styles.demo]}>
            <Text style={[styles.badgeText, { color: ZINC[200] }]}>{m.demoBadge}</Text>
          </View>
        </View>
        <ProPrice cycle={cycle} />
        <PointList points={m.proPoints} onDark />
        <View style={styles.action}>
          <ProAction />
        </View>
      </View>
      {ready ? (
        <VipOverlay
          clock={clock}
          radius={RADIUS}
          sparks={SPARKS}
          crown={{ right: 28, top: 28, size: 40 }}
          shineStrength={0.15}
          {...size}
        />
      ) : null}
    </View>
  )
}

export function PlanCards() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const [cycle, setCycle] = useState<BillingCycle>('yearly')
  return (
    <View style={styles.wrap}>
      <BillingSwitch cycle={cycle} onChange={setCycle} />
      <View style={styles.cards}>
        <FreeCard />
        <ProCard cycle={cycle} />
      </View>
      <Text style={[styles.footnote, { color: palette.mutedForeground }]}>
        {pricingCopy[locale].billingFootnote}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: 24 },
  cards: { gap: 20 },
  card: { borderRadius: RADIUS, borderWidth: 1, padding: 24, overflow: 'hidden' },
  freePrice: { gap: 8 },
  free: { boxShadow: SHADOW.xs },
  pro: { borderWidth: 0, padding: 25, backgroundColor: NIGHT.plan },
  freeHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  proHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    paddingRight: 56,
  },
  plan: { fontSize: 18, lineHeight: 28, fontWeight: '600', letterSpacing: -0.45 },
  badge: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, lineHeight: 16.5, fontWeight: '500' },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2 },
  demo: { borderWidth: 1, borderColor: alpha(WHITE, 0.15), backgroundColor: alpha(WHITE, 0.06) },
  pillText: { fontSize: 11, lineHeight: 16.5, fontWeight: '600' },
  white: { color: WHITE },
  action: { paddingTop: 32 },
  footnote: { fontSize: 12, lineHeight: 16, textAlign: 'center' },
})

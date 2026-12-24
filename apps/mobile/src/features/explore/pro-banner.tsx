/** Luva Pro banner with the VIP motion: halo, beam, light sweep, sparks and crown. */
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useSectionView } from '../../effects/in-view'
import { useClock } from '../../effects/use-clock'
import { VipHalo } from '../../effects/vip/vip-halo'
import { VipOverlay } from '../../effects/vip/vip-overlay'
import { VipStage } from '../../effects/vip/vip-stage'
import { useLocale } from '../../i18n/locale-context'
import { alpha, VIOLET, WHITE, ZINC } from '../../theme/scale'
import { ScalePressable } from '../../ui/primitives'
import { MONO } from '../../ui/typography/fonts'
import { Text } from '../../ui/typography/text'
import { ProVault } from './promo/pro-vault'

const RADIUS = 24
const SPARKS = [
  { id: 's1', left: 52, top: 14, size: 12 },
  { id: 's2', left: 66, top: 76, size: 14 },
  { id: 's3', left: 78, top: 10, size: 10 },
  { id: 's4', left: 93, top: 44, size: 13 },
  { id: 's5', left: 86, top: 82, size: 11 },
  { id: 's6', left: 42, top: 80, size: 9 },
] as const

interface ProBannerProps {
  onOpenPricing: () => void
  onBrowseCatalog: () => void
}

export function ProBanner({ onOpenPricing, onBrowseCatalog }: ProBannerProps) {
  const { t } = useLocale()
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
      <View style={styles.card}>
        {ready ? <VipStage {...size} /> : null}
        <View>
          <Text style={styles.eyebrow}>{t('proPromoLabel')}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {t('proPromoTitle')}
          </Text>
          <Text style={styles.body}>{t('proPromoBody')}</Text>
          <View style={styles.actions}>
            <ScalePressable
              onPress={onOpenPricing}
              accessibilityRole="button"
              style={styles.primary}
            >
              <Text style={styles.primaryText}>{t('proPromoCta')}</Text>
            </ScalePressable>
            <ScalePressable
              onPress={onBrowseCatalog}
              accessibilityRole="button"
              style={styles.secondary}
            >
              <Text style={styles.secondaryText}>{t('proPromoSecondary')}</Text>
            </ScalePressable>
          </View>
        </View>
        <ProVault clock={clock} />
      </View>
      {ready ? (
        <VipOverlay
          clock={clock}
          radius={RADIUS}
          sparks={SPARKS}
          crown={{ right: 24, top: 24, size: 32 }}
          shineStrength={0.18}
          {...size}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS,
    /* 28 plus the web's transparent border */
    padding: 29,
    gap: 32,
    overflow: 'hidden',
    backgroundColor: ZINC[900],
  },
  eyebrow: {
    color: VIOLET[200],
    fontFamily: MONO,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 8,
    color: WHITE,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  body: { marginTop: 12, color: ZINC[200], fontSize: 14, lineHeight: 24 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 24 },
  primary: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 999,
    backgroundColor: VIOLET[600],
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px 24px ${alpha(VIOLET[500], 0.55)}`,
  },
  primaryText: { color: WHITE, fontSize: 16, lineHeight: 24, fontWeight: '500' },
  secondary: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.25),
    backgroundColor: alpha(WHITE, 0.1),
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: WHITE, fontSize: 14, lineHeight: 20, fontWeight: '500' },
})

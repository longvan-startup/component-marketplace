/** Hero buttons: violet pill with a light sweep, Pro pill with a running border beam. */
import { Canvas } from '@shopify/react-native-skia'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'

import { BeamRing, PILL_BEAM } from '../../../effects/beam-ring'
import { Shine } from '../../../effects/shine'
import { CROWN_PATH } from '../../../effects/vip/icon-paths'
import { useLocale } from '../../../i18n/locale-context'
import { VIOLET } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'

const CROWN = 15

export function HeroActions({
  clock,
  onOpenCatalog,
  onOpenPricing,
}: {
  clock: SharedValue<number>
  onOpenCatalog: () => void
  onOpenPricing: () => void
}) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [primaryWidth, setPrimaryWidth] = useState(0)
  const [pro, setPro] = useState({ width: 0, height: 0 })

  return (
    <View style={styles.row}>
      <ScalePressable
        scaleTo={0.96}
        onPress={onOpenCatalog}
        accessibilityRole="button"
        accessibilityLabel={t('exploreOpenCatalog')}
        onLayout={(event) => setPrimaryWidth(event.nativeEvent.layout.width)}
        style={[styles.shadow, { backgroundColor: palette.primary }]}
      >
        <View style={styles.primary}>
          {primaryWidth > 0 ? (
            <Shine
              clock={clock}
              parentWidth={primaryWidth}
              widthRatio={1 / 3}
              skewDeg={-20}
              duration={1.35}
              gap={3.1}
              strength={0.27}
            />
          ) : null}
          <Text style={[styles.label, { color: palette.primaryForeground }]}>
            {t('exploreOpenCatalog')}
          </Text>
          <LuvaIcon name="arrow-right" color={palette.primaryForeground} size={16} />
        </View>
      </ScalePressable>

      <ScalePressable
        scaleTo={0.96}
        onPress={onOpenPricing}
        accessibilityRole="button"
        accessibilityLabel={t('exploreViewPro')}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout
          setPro({ width, height })
        }}
        style={[styles.pro, { backgroundColor: palette.surface }]}
      >
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.proBorder, { borderColor: palette.border }]}
        />
        {pro.width > 0 ? (
          <Canvas pointerEvents="none" style={[StyleSheet.absoluteFill, styles.beam]}>
            <BeamRing
              clock={clock}
              width={pro.width}
              height={pro.height}
              radius={pro.height / 2}
              thickness={1.5}
              duration={4.2}
              beam={PILL_BEAM}
            />
          </Canvas>
        ) : null}
        <Svg width={CROWN} height={CROWN} viewBox="0 0 24 24" pointerEvents="none">
          <Path d={CROWN_PATH} fill={palette.primary} />
        </Svg>
        <Text style={[styles.label, { color: palette.foreground }]}>{t('exploreViewPro')}</Text>
      </ScalePressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 8,
  },
  shadow: {
    borderRadius: 999,
    shadowColor: VIOLET[600],
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 14,
    elevation: 8,
  },
  primary: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 999,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pro: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proBorder: { borderRadius: 999, borderWidth: 1 },
  beam: { opacity: 0.75 },
  label: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
})

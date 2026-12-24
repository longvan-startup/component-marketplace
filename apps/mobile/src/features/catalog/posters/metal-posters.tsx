/** Metallic card and the plain poster for components without their own art. */
import type { CatalogComponent } from '@marketplace/shared'
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'

import { DotBackdrop } from '../../../effects/dot-backdrop'
import { alpha, BLACK, EMERALD, VIOLET, WHITE } from '../../../theme/scale'
import { AMBER, METAL, PLAIN } from './ink'
import { Frame, Shimmer, StyledText } from './poster-kit'

const CARD_WIDTH = 216
const BRUSH = Array.from({ length: CARD_WIDTH / 3 }, (_, i) => i * 3)
const ACCENT = {
  animation: EMERALD[400],
  'react-component': VIOLET[400],
  tool: AMBER[400],
} as const

export function MetalPoster() {
  return (
    <Frame color={METAL.room}>
      <LinearGradient
        colors={METAL.body}
        locations={[0, 0.48, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {BRUSH.map((left) => (
          <View key={left} style={[styles.brush, { left }]} />
        ))}
        <Shimmer colors={[alpha(WHITE, 0), alpha(WHITE, 0.18), alpha(WHITE, 0)]} />
        <View style={styles.between}>
          <StyledText size={8} color={METAL.text} style={styles.brand}>
            LUVA PRIVATE
          </StyledText>
          <StyledText size={7.5} color={METAL.soft} style={styles.serial}>
            TI-0428
          </StyledText>
        </View>
        <LinearGradient
          colors={METAL.chip}
          locations={[0, 0.52, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.chip}
        >
          <View style={[styles.chipLine, { left: '33%' }]} />
          <View style={[styles.chipLine, { right: '33%' }]} />
          <View style={styles.chipCross} />
        </LinearGradient>
        <View style={styles.between}>
          <StyledText size={9.5} color={METAL.text} style={styles.number}>
            4532 •••• 9814
          </StyledText>
          <StyledText size={8} color={METAL.soft}>
            08/29
          </StyledText>
        </View>
      </LinearGradient>
    </Frame>
  )
}

export function PlainPoster({
  item,
}: {
  item: Pick<CatalogComponent, 'slug' | 'category' | 'latestVersion'>
}) {
  const accent = ACCENT[item.category]
  const tile = { borderColor: alpha(accent, 0.35), backgroundColor: alpha(accent, 0.12) }
  return (
    <Frame color={PLAIN.room}>
      <DotBackdrop
        width={420}
        height={340}
        spacing={18}
        radius={1}
        color={alpha(WHITE, 0.11)}
        fade="none"
      />
      <View style={styles.specimen}>
        <View style={styles.between}>
          <View style={styles.dots}>
            {[accent, alpha(WHITE, 0.25), alpha(WHITE, 0.12)].map((backgroundColor) => (
              <View key={backgroundColor} style={[styles.dot, { backgroundColor }]} />
            ))}
          </View>
          <StyledText size={9.5} color={PLAIN.soft}>
            v{item.latestVersion}
          </StyledText>
        </View>
        <View style={styles.stack}>
          <View style={[styles.tile, { left: 0, bottom: 0 }, tile]} />
          <View style={[styles.tile, { left: 14, top: 14 }, tile]} />
          <View style={[styles.tile, { right: 0, top: 0 }, tile]} />
        </View>
        <View style={styles.slug}>
          <StyledText size={10} color={PLAIN.text}>
            {item.slug}
          </StyledText>
        </View>
      </View>
    </Frame>
  )
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH / 1.586,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.18),
    padding: 14,
    justifyContent: 'space-between',
    overflow: 'hidden',
    transform: [{ rotate: '-3deg' }],
    boxShadow: `inset 0 1px 0 ${alpha(WHITE, 0.22)}, 0 18px 32px ${alpha(BLACK, 0.5)}`,
  },
  brush: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: alpha(WHITE, 0.03) },
  brand: { fontWeight: '600', letterSpacing: 1.6 },
  serial: { letterSpacing: 0.75 },
  chip: {
    width: 32,
    height: 24,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: alpha(BLACK, 0.25),
    overflow: 'hidden',
  },
  chipLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: alpha(BLACK, 0.25),
  },
  chipCross: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: alpha(BLACK, 0.25),
  },
  number: { letterSpacing: 1.33 },
  specimen: {
    width: 232,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.12),
    backgroundColor: PLAIN.body,
    padding: 14,
    boxShadow: `0 14px 30px ${alpha(BLACK, 0.45)}`,
  },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 2 },
  stack: { alignSelf: 'center', width: 48, height: 48, marginVertical: 14 },
  tile: { position: 'absolute', width: 20, height: 20, borderRadius: 4, borderWidth: 1 },
  slug: {
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.08),
    backgroundColor: PLAIN.label,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
})

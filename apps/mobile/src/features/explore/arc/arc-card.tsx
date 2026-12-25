/** One 312x340 card on the arc. */
import type { CatalogComponent } from '@marketplace/shared'
import { LinearGradient } from 'expo-linear-gradient'
import { useRef } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { resolveAccessTier } from '../../../data/catalog/catalog-view'
import { componentText } from '../../../data/web-copy/demo'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, VIOLET, WHITE, ZINC } from '../../../theme/scale'
import { StageCategoryPill, StageTierPill } from '../../../ui/stage-pills'
import { Text } from '../../../ui/typography/text'
import type { OriginRect } from '../../catalog/bench/use-bench-motion'
import { ComponentPoster } from '../../catalog/posters/component-poster'
import { ARC, arcPose, depthScale, ringDelta } from './arc-math'

interface ArcCardProps {
  item: CatalogComponent
  index: number
  count: number
  isCenter: boolean
  zIndex: number
  position: SharedValue<number>
  velocity: SharedValue<number>
  /** drives the poster loops while the arc is on screen */
  clock: SharedValue<number>
  onPress: (origin: OriginRect) => void
}

export function ArcCard(props: ArcCardProps) {
  const { item, index, count, isCenter, zIndex, position, velocity, clock, onPress } = props
  const { t } = useLocale()
  const isPro = resolveAccessTier(item) === 'pro'
  const card = useRef<React.ComponentRef<typeof View>>(null)
  const { locale } = useLocale()

  const poseStyle = useAnimatedStyle(() => {
    const pose = arcPose(ringDelta(index, position.value, count), velocity.value)
    const depth = depthScale(pose.z)
    return {
      opacity: pose.opacity,
      transform: [
        { perspective: ARC.perspective },
        { translateX: pose.x * depth },
        { translateY: pose.y * depth },
        { rotateY: `${pose.rotateY}deg` },
        { rotateZ: `${pose.rotateZ}deg` },
        { scale: pose.scale * depth },
      ],
    }
  })
  const shadeStyle = useAnimatedStyle(() => ({
    opacity: arcPose(ringDelta(index, position.value, count), velocity.value).shade,
  }))

  const border = isCenter
    ? isPro
      ? alpha(VIOLET[400], 0.7)
      : alpha(WHITE, 0.3)
    : alpha(WHITE, 0.12)

  return (
    <Animated.View style={[styles.slot, { zIndex }, poseStyle]}>
      <Pressable
        ref={card}
        onPress={() =>
          card.current?.measureInWindow((x, y, width, height) => onPress({ x, y, width, height }))
        }
        accessibilityRole="button"
        accessibilityLabel={item.name}
        importantForAccessibility={isCenter ? 'yes' : 'no-hide-descendants'}
        style={[styles.card, { borderColor: border }]}
      >
        <ComponentPoster item={item} clock={clock} />
        <View style={styles.pills}>
          <StageCategoryPill label={catalogCopy[locale].categories[item.category]} />
          <StageTierPill isPro={isPro} />
        </View>
        <LinearGradient
          colors={[alpha(ZINC[950], 0), alpha(ZINC[950], 0.92), ZINC[950]]}
          locations={[0, 0.5, 1]}
          style={styles.caption}
        >
          <View style={styles.captionText}>
            <Text numberOfLines={1} style={styles.name}>
              {item.name}
            </Text>
            <Text numberOfLines={1} style={styles.summary}>
              {componentText(item, locale).summary}
            </Text>
          </View>
          <View style={[styles.open, isCenter ? styles.openCenter : styles.openSide]}>
            <Text style={[styles.openText, { color: isCenter ? ZINC[950] : alpha(WHITE, 0.9) }]}>
              {t('exploreOpenStudio')}
            </Text>
          </View>
        </LinearGradient>
        <Animated.View pointerEvents="none" style={[styles.shade, shadeStyle]} />
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: ARC.cardWidth,
    height: ARC.cardHeight,
    marginLeft: -ARC.cardWidth / 2,
    marginTop: -ARC.cardHeight / 2,
  },
  card: {
    flex: 1,
    borderRadius: 28,
    borderWidth: 1,
    backgroundColor: ZINC[950],
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  pills: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  caption: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 64,
    paddingBottom: 16,
  },
  captionText: { flex: 1, gap: 2 },
  name: { color: WHITE, fontSize: 18, lineHeight: 28, fontWeight: '600', letterSpacing: -0.45 },
  summary: { color: ZINC[300], fontSize: 12, lineHeight: 16 },
  open: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  openCenter: { backgroundColor: WHITE },
  openSide: {
    backgroundColor: alpha(WHITE, 0.1),
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.2),
  },
  openText: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: BLACK },
})

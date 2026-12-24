/** Image accordion, stone skip, glass bubble. */
import { LinearGradient } from 'expo-linear-gradient'
import {
  Image,
  type ImageSourcePropType,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'

import { alpha, BLACK, WHITE, ZINC } from '../../../theme/scale'
import { GLASS } from './ink'
import { Shimmer } from './poster-kit'

const SPECIMEN: ImageSourcePropType = require('../../../../assets/posters/optical-specimen.webp')
const STONE: ImageSourcePropType = require('../../../../assets/posters/stone-skip.webp')
const PHOTOS: readonly { id: string; source: ImageSourcePropType }[] = [
  { id: 'violet', source: require('../../../../assets/posters/violet-dunes.webp') },
  { id: 'amber', source: require('../../../../assets/posters/amber-ridge.webp') },
  { id: 'jade', source: require('../../../../assets/posters/jade-valley.webp') },
  { id: 'blue', source: require('../../../../assets/posters/blue-horizon.webp') },
  { id: 'rose', source: require('../../../../assets/posters/rose-canyon.webp') },
]
const BALL = 112

export function AccordionPoster() {
  return (
    <View style={styles.accordion}>
      {PHOTOS.map((photo, index) => (
        <View key={photo.id} style={[styles.photo, { flex: index === 0 ? 4 : 1 }]}>
          <Image source={photo.source} resizeMode="cover" style={styles.cover} />
          <LinearGradient
            colors={[alpha(ZINC[950], 0), alpha(ZINC[950], 0.55)]}
            locations={[0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      ))}
    </View>
  )
}

export function StonePoster() {
  return <Image source={STONE} resizeMode="cover" style={styles.cover} />
}

export function GlassPoster() {
  const { width } = useWindowDimensions()
  /* the web draws the same picture again, larger, inside the ball */
  const zoom = Math.min(1.25, width / 320)
  return (
    <View style={styles.glass}>
      <Image source={SPECIMEN} resizeMode="cover" style={styles.cover} />
      <View style={styles.shadow} />
      <View style={styles.ball}>
        <Image
          source={SPECIMEN}
          resizeMode="cover"
          style={[styles.refracted, { transform: [{ scale: zoom }] }]}
        />
        <Shimmer width="50%" colors={[alpha(WHITE, 0), alpha(WHITE, 0.2), alpha(WHITE, 0)]} />
        <View style={styles.fringe} />
        <View style={styles.gloss} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  cover: { position: 'absolute', width: '100%', height: '100%' },
  accordion: { flex: 1, flexDirection: 'row', gap: 4, backgroundColor: ZINC[950] },
  photo: { overflow: 'hidden' },
  glass: { flex: 1, backgroundColor: GLASS.room, overflow: 'hidden' },
  shadow: {
    position: 'absolute',
    left: '50%',
    top: '44%',
    width: 104,
    height: 104,
    marginLeft: -52,
    marginTop: -52,
    borderRadius: 52,
    boxShadow: `0 0 16px 12px ${alpha(BLACK, 0.5)}`,
  },
  ball: {
    position: 'absolute',
    left: '50%',
    top: '42%',
    width: BALL,
    height: BALL,
    marginLeft: -BALL / 2,
    marginTop: -BALL / 2,
    borderRadius: BALL / 2,
    overflow: 'hidden',
    backgroundColor: GLASS.room,
  },
  refracted: {
    position: 'absolute',
    left: '-72%',
    top: '-44%',
    width: '245%',
    height: '195%',
  },
  fringe: {
    ...StyleSheet.absoluteFill,
    borderRadius: BALL / 2,
    boxShadow: `inset 0 0 0 1px ${alpha(WHITE, 0.6)}, inset 1.5px 0 2px ${alpha(GLASS.cold, 0.5)}, inset -1.5px 0 2px ${alpha(GLASS.warm, 0.45)}, inset 0 1.5px 2px ${alpha(WHITE, 0.75)}, inset 0 0 14px ${alpha(BLACK, 0.34)}`,
  },
  gloss: {
    position: 'absolute',
    left: '12%',
    top: '8%',
    width: '50%',
    height: '28%',
    borderRadius: 40,
    experimental_backgroundImage: `radial-gradient(ellipse at center, ${alpha(WHITE, 0.6)}, ${alpha(WHITE, 0)} 70%)`,
  },
})

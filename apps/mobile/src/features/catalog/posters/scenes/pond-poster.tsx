/** Pond with rings on the water. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import { alpha } from '../../../../theme/scale'
import { POND } from '../ink'
import { Fade } from '../poster-kit'

const RINGS = [
  { size: 40, opacity: 0.45 },
  { size: 80, opacity: 0.25 },
  { size: 128, opacity: 0.14 },
] as const

export function PondPoster() {
  return (
    <LinearGradient colors={POND.water} style={styles.pond}>
      {RINGS.map((ring, index) => (
        <Fade
          key={ring.size}
          index={index}
          style={{
            position: 'absolute',
            width: ring.size,
            height: ring.size,
            borderRadius: ring.size / 2,
            borderWidth: 1,
            borderColor: alpha(POND.ring, ring.opacity),
          }}
        />
      ))}
      <View style={[styles.stone, { left: '34%', top: '62%', width: 20, height: 12 }]} />
      <View
        style={[
          styles.stone,
          {
            right: '28%',
            top: '56%',
            width: 24,
            height: 16,
            opacity: 0.75,
            backgroundColor: POND.stones[1],
          },
        ]}
      />
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  pond: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stone: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: POND.stones[0],
    opacity: 0.8,
  },
})

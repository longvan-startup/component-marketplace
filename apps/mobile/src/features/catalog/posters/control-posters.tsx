/** Tactile switches and sculpted buttons. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'

import { alpha, EMERALD, VIOLET, WHITE, ZINC } from '../../../theme/scale'
import { AMBER, BUTTONS, ROSE, TACTILE, TINT } from './ink'
import { Fill, Shimmer, StyledText } from './poster-kit'

export function TactilePoster() {
  return (
    <Fill color={TACTILE.room}>
      <View style={[styles.grid, { width: 168 }]}>
        <View style={[styles.track, styles.pill, styles.green]}>
          <LinearGradient colors={TACTILE.thumb} style={styles.thumb} />
        </View>
        <View style={[styles.track, styles.rocker]}>
          <StyledText size={9} color={ZINC[500]} style={styles.bold}>
            O
          </StyledText>
          <StyledText size={9} color={AMBER[400]} style={styles.bold}>
            I
          </StyledText>
        </View>
        <View style={[styles.track, styles.pill, styles.indigo]}>
          <View style={[styles.thumb, { backgroundColor: TACTILE.indigoThumb }]} />
        </View>
        <View style={[styles.track, styles.red]}>
          <View style={styles.redThumb} />
        </View>
      </View>
    </Fill>
  )
}

export function ButtonsPoster() {
  return (
    <Fill color={BUTTONS.room}>
      <View style={[styles.grid, { width: 180 }]}>
        <LinearGradient colors={BUTTONS.cnc} style={[styles.button, styles.cnc]}>
          <StyledText size={9.5} color={WHITE} style={styles.semibold}>
            CNC
          </StyledText>
        </LinearGradient>
        <View style={[styles.button, styles.deploy]}>
          <StyledText size={9.5} color={WHITE} style={styles.semibold}>
            DEPLOY
          </StyledText>
        </View>
        <View style={[styles.button, styles.beam]}>
          <Shimmer
            width="50%"
            colors={[alpha(VIOLET[300], 0), alpha(VIOLET[300], 0.35), alpha(VIOLET[300], 0)]}
          />
          <StyledText size={9.5} color={ZINC[200]}>
            BEAM
          </StyledText>
        </View>
        <View style={[styles.button, styles.roll]}>
          <StyledText size={9.5} color={BUTTONS.rollText} style={styles.bold}>
            ROLL ↗
          </StyledText>
        </View>
      </View>
    </Fill>
  )
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' },
  semibold: { fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  track: {
    width: 80,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderRadius: 8,
    borderWidth: 1,
    padding: 4,
  },
  pill: { borderRadius: 18 },
  green: { borderColor: alpha(EMERALD[400], 0.45), backgroundColor: TACTILE.green },
  rocker: {
    justifyContent: 'space-around',
    borderColor: alpha(WHITE, 0.15),
    backgroundColor: TACTILE.rocker,
  },
  indigo: { borderColor: alpha(TINT.indigo, 0.4), backgroundColor: TACTILE.indigo },
  red: { borderColor: alpha(ROSE[400], 0.5), backgroundColor: TACTILE.red },
  thumb: { width: 24, height: 24, borderRadius: 12 },
  redThumb: { width: 28, height: 24, borderRadius: 4, backgroundColor: ROSE[500] },
  button: {
    width: 86,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
  cnc: { borderColor: alpha(WHITE, 0.18), boxShadow: `0 3px 0 ${BUTTONS.base}` },
  deploy: { borderColor: alpha(VIOLET[400], 0.6), backgroundColor: alpha(VIOLET[600], 0.8) },
  beam: { borderColor: alpha(WHITE, 0.18), backgroundColor: BUTTONS.beam, overflow: 'hidden' },
  roll: { borderColor: alpha(WHITE, 0.25), backgroundColor: BUTTONS.roll },
})

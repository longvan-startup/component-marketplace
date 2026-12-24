/** Command vault, split-flap board, one-time code. */
import { StyleSheet, View } from 'react-native'

import { alpha, BLACK, EMERALD, WHITE } from '../../../theme/scale'
import { FLAP, OTP, VAULT } from './ink'
import { Fade, Frame, Shimmer, StyledText } from './poster-kit'

const FLAP_ROWS = [
  { id: 'a', from: 0, text: ['L', 'U', 'V', 'A'] },
  { id: 'b', from: 4, text: ['6', '0', 'F', 'P', 'S'] },
] as const

export function VaultPoster() {
  return (
    <Frame color={VAULT.room} pad={20}>
      <View style={styles.vault}>
        <View style={styles.runners}>
          <StyledText size={9.5} color={WHITE} style={styles.runnerOn}>
            bun
          </StyledText>
          <StyledText size={9.5} color={VAULT.idle}>
            pnpm
          </StyledText>
          <StyledText size={9.5} color={VAULT.idle}>
            npm
          </StyledText>
        </View>
        <View style={styles.command}>
          <StyledText size={10.5} color={VAULT.text}>
            <StyledText size={10.5} color={VAULT.prefix}>
              bunx
            </StyledText>{' '}
            @luva/vernier
          </StyledText>
          <View style={styles.copy}>
            <StyledText size={9} color={WHITE} style={styles.semibold}>
              Copy
            </StyledText>
          </View>
          <Shimmer colors={[alpha(WHITE, 0), alpha(WHITE, 0.14), alpha(WHITE, 0)]} />
        </View>
      </View>
    </Frame>
  )
}

export function FlapPoster() {
  return (
    <Frame color={FLAP.room} pad={20}>
      <View style={styles.board}>
        {FLAP_ROWS.map((row) => (
          <View key={row.id} style={styles.flapRow}>
            {row.text.map((char, index) => (
              <Fade key={char} index={row.from + index} style={styles.flap}>
                <StyledText size={16} color={FLAP.text} style={styles.bold}>
                  {char}
                </StyledText>
                <View style={styles.hinge} />
              </Fade>
            ))}
          </View>
        ))}
      </View>
    </Frame>
  )
}

export function OtpPoster() {
  const light = alpha(EMERALD[400], 0.35)
  const clear = alpha(EMERALD[400], 0)
  return (
    <View style={styles.otpRoom}>
      <View style={styles.otp}>
        <Shimmer colors={[clear, light, clear]} />
        {['1', '2', '3', '4', '5', '6'].map((digit) => (
          <View key={digit} style={styles.otpCell}>
            <StyledText size={12} color={EMERALD[300]} style={styles.bold}>
              {digit}
            </StyledText>
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  vault: {
    width: '100%',
    maxWidth: 242,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.12),
    backgroundColor: VAULT.body,
    overflow: 'hidden',
  },
  runners: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: alpha(WHITE, 0.08),
  },
  runnerOn: { fontWeight: '600', borderBottomWidth: 1, borderBottomColor: WHITE, paddingBottom: 2 },
  command: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    overflow: 'hidden',
  },
  copy: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.15),
    backgroundColor: VAULT.key,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  board: {
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.1),
    backgroundColor: FLAP.board,
    padding: 12,
  },
  flapRow: { flexDirection: 'row', gap: 4 },
  flap: {
    width: 28,
    height: 36,
    borderRadius: 4,
    backgroundColor: FLAP.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hinge: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: alpha(BLACK, 0.85),
  },
  otpRoom: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: OTP.room,
  },
  otp: {
    flexDirection: 'row',
    gap: 6,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.1),
    backgroundColor: OTP.tray,
    overflow: 'hidden',
  },
  otpCell: {
    width: 24,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: alpha(EMERALD[400], 0.45),
    backgroundColor: OTP.cell,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

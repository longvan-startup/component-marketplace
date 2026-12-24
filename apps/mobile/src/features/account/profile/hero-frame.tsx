/** The card shared by the profile and security heroes: a line of light, the blocks, the content. */
import { LinearGradient } from 'expo-linear-gradient'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { RADII } from '../../../theme/tokens'
import { Rise } from '../account-motion'
import { ProfileMarks } from './profile-marks'
import { useTouchLight } from './use-touch-light'

export function HeroFrame({ paddingY, children }: { paddingY: number; children: ReactNode }) {
  const { palette } = useTheme()
  const { light, touchProps } = useTouchLight()
  const clear = alpha(palette.primary, 0)
  return (
    <View
      {...touchProps}
      style={[
        styles.hero,
        {
          paddingVertical: paddingY,
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <LinearGradient
        colors={[clear, alpha(palette.primary, 0.6), clear]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.line}
      />
      <ProfileMarks light={light} />
      <Rise index={0}>{children}</Rise>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { overflow: 'hidden', borderRadius: RADII.card, borderWidth: 1, paddingHorizontal: 24 },
  line: { position: 'absolute', top: 0, left: 40, right: 40, height: 1 },
})

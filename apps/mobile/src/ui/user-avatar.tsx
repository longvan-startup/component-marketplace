/** The user's https photo, or their initials on the violet disc. */
import type { AuthUser } from '@marketplace/shared'
import { LinearGradient } from 'expo-linear-gradient'
import { Image, StyleSheet } from 'react-native'

import { profileInitials, safeAvatarUrl } from '../data/account/profile-text'
import { VIOLET } from '../theme/scale'
import { useTheme } from '../theme/theme-context'
import { Text } from './typography/text'

export function UserAvatar({ user, size }: { user: AuthUser; size: number }) {
  const { palette } = useTheme()
  const photo = safeAvatarUrl(user.image)
  return (
    <LinearGradient
      colors={[VIOLET[600], VIOLET[400]]}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}
    >
      {photo ? (
        <Image
          source={{ uri: photo }}
          style={StyleSheet.absoluteFill}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Text
          style={[styles.initials, { fontSize: size * 0.32, color: palette.primaryForeground }]}
        >
          {profileInitials(user.name, user.email)}
        </Text>
      )}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  disc: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '600' },
})

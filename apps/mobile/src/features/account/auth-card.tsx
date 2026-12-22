import type { AuthUser } from '@marketplace/shared'
import { useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'

import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { ScalePressable, TierBadge } from '../../ui/primitives'

interface AuthCardProps {
  user: AuthUser | null
  isDemoSession: boolean
  signingIn: boolean
  authError: string | null
  onSignIn: (email: string, password: string) => Promise<void>
  onDemoSignIn: () => void
  onSignOut: () => Promise<void>
}

export function AuthCard({
  user,
  isDemoSession,
  signingIn,
  authError,
  onSignIn,
  onDemoSignIn,
  onSignOut,
}: AuthCardProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (user) {
    const initials = user.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')

    return (
      <View
        style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <View style={styles.profileRow}>
          <View style={[styles.avatar, { backgroundColor: palette.primarySoft }]}>
            <Text style={[styles.avatarText, { color: palette.primary }]}>{initials || 'LU'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.name, { color: palette.foreground }]}>{user.name}</Text>
            <Text style={[styles.email, { color: palette.mutedForeground }]}>{user.email}</Text>
            <View style={styles.badgeRow}>
              <TierBadge tier="free" label={t('accountPlanFree')} />
              {isDemoSession ? (
                <Text style={[styles.demoNote, { color: palette.mutedForeground }]}>
                  {t('modeDemo')}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        <ScalePressable
          onPress={() => {
            void onSignOut()
          }}
          accessibilityRole="button"
          accessibilityLabel={t('accountSignOut')}
          style={[styles.secondaryBtn, { borderColor: palette.border }]}
        >
          <Text style={[styles.secondaryBtnText, { color: palette.danger }]}>
            {t('accountSignOut')}
          </Text>
        </ScalePressable>
      </View>
    )
  }

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <Text style={[styles.sectionTitle, { color: palette.foreground }]}>
        {t('accountSignedOutTitle')}
      </Text>
      <Text style={[styles.helper, { color: palette.mutedForeground }]}>
        {t('accountSignedOutBody')}
      </Text>

      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder={t('accountEmailPlaceholder')}
        placeholderTextColor={palette.mutedForeground}
        style={[
          styles.input,
          {
            backgroundColor: palette.background,
            borderColor: palette.border,
            color: palette.foreground,
          },
        ]}
      />

      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder={t('accountPasswordPlaceholder')}
        placeholderTextColor={palette.mutedForeground}
        style={[
          styles.input,
          {
            backgroundColor: palette.background,
            borderColor: palette.border,
            color: palette.foreground,
          },
        ]}
      />

      {authError ? (
        <Text style={[styles.errorText, { color: palette.danger }]}>{authError}</Text>
      ) : null}

      <ScalePressable
        disabled={signingIn}
        onPress={() => {
          void onSignIn(email, password)
        }}
        accessibilityRole="button"
        accessibilityLabel={t('accountSignIn')}
        style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
      >
        <Text style={[styles.primaryBtnText, { color: palette.primaryForeground }]}>
          {signingIn ? t('accountSigningIn') : t('accountSignIn')}
        </Text>
      </ScalePressable>

      <ScalePressable
        onPress={onDemoSignIn}
        accessibilityRole="button"
        accessibilityLabel={t('accountDemoSignIn')}
        style={[styles.secondaryBtn, { borderColor: palette.border }]}
      >
        <Text style={[styles.secondaryBtnText, { color: palette.foreground }]}>
          {t('accountDemoSignIn')}
        </Text>
      </ScalePressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: RADII.card, borderWidth: 1, padding: SPACING.lg, gap: SPACING.md },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  helper: { fontSize: 13, lineHeight: 19 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800' },
  profileInfo: { flex: 1, gap: 4 },
  name: { fontSize: 17, fontWeight: '700' },
  email: { fontSize: 13 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 2 },
  demoNote: { fontSize: 11, fontWeight: '600' },
  input: {
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    fontSize: 14,
  },
  errorText: { fontSize: 12, fontWeight: '600', lineHeight: 18 },
  primaryBtn: {
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 13, fontWeight: '700' },
})

import type { AuthUser } from '@marketplace/shared'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, SPACING } from '../../theme/tokens'
import { AuthCard } from './auth-card'
import { PreferencesCard } from './preferences-card'

interface AccountScreenProps {
  apiBaseUrl: string
  user: AuthUser | null
  isDemoSession: boolean
  signingIn: boolean
  authError: string | null
  onSignIn: (email: string, password: string) => Promise<void>
  onDemoSignIn: () => void
  onSignOut: () => Promise<void>
}

export function AccountScreen(props: AccountScreenProps) {
  const { palette } = useTheme()
  const { t } = useLocale()

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.foreground }]}>{t('accountTitle')}</Text>
        <Text style={[styles.subtitle, { color: palette.mutedForeground }]}>
          {t('accountSubtitle')}
        </Text>
      </View>

      <AuthCard
        user={props.user}
        isDemoSession={props.isDemoSession}
        signingIn={props.signingIn}
        authError={props.authError}
        onSignIn={props.onSignIn}
        onDemoSignIn={props.onDemoSignIn}
        onSignOut={props.onSignOut}
      />

      <PreferencesCard apiBaseUrl={props.apiBaseUrl} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: LAYOUT.tabBarClearance,
    gap: SPACING.md,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
  },
})

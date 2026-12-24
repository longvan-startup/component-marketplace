/** "Check your inbox", with a resend button that waits 30 seconds between tries. */
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { authForms } from '../../i18n/account/auth-forms'
import { useLocale } from '../../i18n/locale-context'
import { useSession } from '../../shell/session/session-context'
import { useTheme } from '../../theme/theme-context'
import { Button } from '../../ui/controls/button'
import { StatusBanner } from '../../ui/controls/status-banner'
import { Text } from '../../ui/typography/text'

const COOLDOWN_S = 30

export function SignUpDone({ email }: { email: string }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = authForms[locale]
  const { mode, source } = useSession()
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown === 0) return
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const resend = async () => {
    setCooldown(COOLDOWN_S)
    setState('sending')
    try {
      await source.resendVerificationEmail(email)
      setState('sent')
    } catch {
      setState('error')
    }
  }
  if (mode === 'demo') return <StatusBanner variant="success">{m.demoMode}</StatusBanner>
  return (
    <View style={styles.stack}>
      <StatusBanner variant="success">{m.created(email)}</StatusBanner>
      <Button
        variant="secondary"
        label={cooldown > 0 ? m.resendIn(cooldown) : m.resend}
        loading={state === 'sending'}
        disabled={cooldown > 0}
        onPress={resend}
      />
      {state === 'sent' ? (
        <Text style={[styles.sent, { color: palette.mutedForeground }]}>{m.resent}</Text>
      ) : null}
      {state === 'error' ? <StatusBanner variant="error">{m.genericError}</StatusBanner> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  sent: { textAlign: 'center', fontSize: 12, lineHeight: 16 },
})

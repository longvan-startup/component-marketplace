/** Result of the email link: signed in and going home, or an expired link. */
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { auth } from '../../i18n/account/auth'
import { useLocale } from '../../i18n/locale-context'
import { useNav } from '../../shell/nav/nav-context'
import { useSession } from '../../shell/session/session-context'
import { useTheme } from '../../theme/theme-context'
import { Button } from '../../ui/controls/button'
import { StatusBanner } from '../../ui/controls/status-banner'
import { Text } from '../../ui/typography/text'

const REDIRECT_S = 5

export function VerifyPage({ ok }: { ok: boolean }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = auth[locale].verify
  const { goTab, replace } = useNav()
  const { refresh } = useSession()
  const [seconds, setSeconds] = useState(REDIRECT_S)

  useEffect(() => {
    if (ok) void refresh()
  }, [ok, refresh])
  useEffect(() => {
    if (!ok) return
    if (seconds === 0) {
      goTab('explore')
      return
    }
    const timer = setTimeout(() => setSeconds((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [ok, seconds, goTab])

  return (
    <View style={styles.page}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {m.title}
      </Text>
      <View
        style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <StatusBanner variant={ok ? 'success' : 'error'}>{ok ? m.done : m.expired}</StatusBanner>
        {ok ? (
          <Text style={[styles.wait, { color: palette.mutedForeground }]}>
            {m.redirect(seconds)}
          </Text>
        ) : null}
        {ok ? (
          <Button label={m.goHome} onPress={() => goTab('explore')} />
        ) : (
          <Button label={m.toLogin} onPress={() => replace({ name: 'login' })} />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 416,
    alignSelf: 'center',
    gap: 24,
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '600', letterSpacing: -0.6 },
  card: { gap: 16, borderRadius: 16, borderWidth: 1, padding: 24 },
  wait: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
})

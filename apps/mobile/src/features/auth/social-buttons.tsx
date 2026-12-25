/**
 * "or" rule and the two provider buttons. The provider page opens inside the app
 * because its reply sets the session cookie. Google refuses to sign in inside an
 * app's web view, and iOS keeps web view cookies apart, so those say so.
 */
import type { SocialProvider } from '@marketplace/shared'
import { type ReactNode, useState } from 'react'
import { Platform, StyleSheet, View } from 'react-native'

import { ApiClientError } from '../../data/http/api-client'
import { authForms } from '../../i18n/account/auth-forms'
import { useLocale } from '../../i18n/locale-context'
import { useNav } from '../../shell/nav/nav-context'
import { useSession } from '../../shell/session/session-context'
import { useTheme } from '../../theme/theme-context'
import { StatusBanner } from '../../ui/controls/status-banner'
import { LuvaIcon } from '../../ui/icons'
import { ScalePressable } from '../../ui/primitives'
import { Text } from '../../ui/typography/text'
import { GoogleMark } from './google-mark'
import { SocialWeb } from './social-web'

type Problem = 'notConfiguredOnServer' | 'cannotOpen' | 'failed' | 'notInApp'

const worksInApp = (provider: SocialProvider) => provider === 'github' && Platform.OS === 'android'

export function SocialButtons() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = authForms[locale].social
  const nav = useNav()
  const { source, refresh } = useSession()
  const [pending, setPending] = useState<SocialProvider | null>(null)
  const [page, setPage] = useState<string | null>(null)
  const [problem, setProblem] = useState<Problem | null>(null)

  const start = async (provider: SocialProvider) => {
    setProblem(null)
    if (!worksInApp(provider)) {
      setProblem('notInApp')
      return
    }
    setPending(provider)
    try {
      setPage(await source.signInSocial(provider))
    } catch (error) {
      setPending(null)
      const missing = error instanceof ApiClientError && error.code === 'PROVIDER_NOT_FOUND'
      setProblem(missing ? 'notConfiguredOnServer' : 'cannotOpen')
    }
  }
  const finish = async (result: 'done' | 'failed' | 'closed') => {
    setPage(null)
    setPending(null)
    if (result === 'failed') setProblem('failed')
    if (result !== 'done') return
    await refresh()
    nav.goTab('explore')
  }
  const button = (provider: SocialProvider, name: string, icon: ReactNode) => (
    <ScalePressable
      disabled={pending !== null}
      onPress={() => start(provider)}
      accessibilityRole="button"
      accessibilityLabel={pending === provider ? m.redirecting(name) : m.continueWith(name)}
      style={[
        styles.button,
        { backgroundColor: palette.surface, borderColor: palette.border },
        pending !== null && styles.off,
      ]}
    >
      {icon}
    </ScalePressable>
  )
  const rule = <View style={[styles.rule, { backgroundColor: palette.border }]} />
  return (
    <>
      {problem ? <StatusBanner variant="error">{m[problem]}</StatusBanner> : null}
      <View style={styles.or}>
        {rule}
        <Text style={[styles.orText, { color: palette.mutedForeground }]}>{m.or}</Text>
        {rule}
      </View>
      <View style={styles.row}>
        {button('google', m.google, <GoogleMark size={20} />)}
        {button(
          'github',
          m.github,
          <LuvaIcon name="github" size={20} color={palette.foreground} />,
        )}
      </View>
      {page ? <SocialWeb url={page} onFinish={finish} /> : null}
    </>
  )
}

const styles = StyleSheet.create({
  or: { height: 16, marginVertical: -3, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rule: { flex: 1, height: 1 },
  orText: { fontSize: 12, lineHeight: 16 },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.6 },
})

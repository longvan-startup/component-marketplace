/**
 * "or" rule and the two provider buttons. The provider page opens in the system
 * browser, which comes back to the app with the session.
 */
import type { SocialProvider } from '@marketplace/shared'
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'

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
import { SIGNED_IN_URL, signInInBrowser } from './social-browser'

type Problem = 'notConfiguredOnServer' | 'cannotOpen' | 'notInApp' | { error: string }

/* `INVALID_CALLBACK_URL`: this API does not know the address of the app */
const PROBLEMS: Record<string, Problem> = {
  PROVIDER_NOT_FOUND: 'notConfiguredOnServer',
  INVALID_CALLBACK_URL: 'notInApp',
}

export function SocialButtons() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = authForms[locale].social
  const nav = useNav()
  const { source, refresh } = useSession()
  const [pending, setPending] = useState<SocialProvider | null>(null)
  const [problem, setProblem] = useState<Problem | null>(null)

  const start = async (provider: SocialProvider) => {
    setProblem(null)
    setPending(provider)
    try {
      const result = await signInInBrowser(await source.signInSocial(provider, SIGNED_IN_URL))
      if (typeof result === 'object') setProblem(result)
      if (result !== 'done') return
      await refresh()
      nav.goTab('explore')
    } catch (error) {
      const code = error instanceof ApiClientError ? error.code : undefined
      setProblem(PROBLEMS[code ?? ''] ?? 'cannotOpen')
    } finally {
      setPending(null)
    }
  }
  const explain = (what: Problem) => {
    if (typeof what === 'string') return m[what]
    return what.error === 'account_not_linked' ? m.notVerified : `${m.failed} (${what.error})`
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
      {problem ? <StatusBanner variant="error">{explain(problem)}</StatusBanner> : null}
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

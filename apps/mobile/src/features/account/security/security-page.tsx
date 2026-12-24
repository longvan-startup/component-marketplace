/** Password, sessions and access tokens: the web's /account/security page. */
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { InViewSection } from '../../../effects/in-view'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useSession } from '../../../shell/session/session-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Card } from '../../../ui/controls/card'
import { StatusBanner } from '../../../ui/controls/status-banner'
import { Text } from '../../../ui/typography/text'
import { Rise } from '../account-motion'
import { TokenSettings } from '../tokens/token-settings'
import { PasswordCard } from './password-card'
import { SecurityHero } from './security-hero'
import { SessionsCard } from './sessions-card'

export function SecurityPage() {
  return (
    <InViewSection style={styles.page}>
      <SecurityHero />
      <Rise index={1}>
        <SecurityBody />
      </Rise>
    </InViewSection>
  )
}

function SecurityBody() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = account[locale]
  const { user, status, refresh } = useSession()
  const [signedOutAll, setSignedOutAll] = useState(false)

  if (status === 'loading') return <StatusBanner variant="info">{m.checking}</StatusBanner>
  if (status === 'unavailable') {
    return (
      <View style={styles.block}>
        <StatusBanner variant="error">{m.unavailable}</StatusBanner>
        <Button
          variant="secondary"
          label={m.retry}
          onPress={() => void refresh()}
          style={styles.tall}
        />
      </View>
    )
  }
  if (!user) {
    return (
      <Card style={styles.block}>
        {signedOutAll ? <StatusBanner variant="success">{m.signedOutAll}</StatusBanner> : null}
        <Text style={[styles.text, { color: palette.mutedForeground }]}>{m.signInPrompt}</Text>
        <Button label={m.signIn} onPress={() => nav.open({ name: 'login' })} style={styles.tall} />
      </Card>
    )
  }
  return (
    <View style={styles.cards}>
      <View style={styles.pair}>
        <PasswordCard />
        <SessionsCard onSignedOut={() => setSignedOutAll(true)} />
      </View>
      <TokenSettings />
    </View>
  )
}

const styles = StyleSheet.create({
  page: { gap: 32, paddingHorizontal: 16, paddingVertical: 32 },
  block: { alignItems: 'flex-start', gap: 16 },
  tall: { height: 44 },
  text: { fontSize: 14, lineHeight: 20 },
  cards: { gap: 24 },
  pair: { gap: 20 },
})

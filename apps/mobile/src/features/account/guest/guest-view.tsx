/** The account tab with nobody signed in: the profile hero without a person, then what an account adds. */
import { StyleSheet, View } from 'react-native'

import { InViewSection } from '../../../effects/in-view'
import { account } from '../../../i18n/account/account'
import { guest } from '../../../i18n/account/guest'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { LuvaIcon } from '../../../ui/icons'
import { Text } from '../../../ui/typography/text'
import { LightRing, RING_SIZE, Rise } from '../account-motion'
import { HeroFrame } from '../profile/hero-frame'
import { GuestPerks } from './guest-perks'

const FACE = 64

/** `onRetry` is set when the session could not be checked, so signing in may not be needed. */
export function GuestView({ onRetry }: { onRetry?: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = account[locale]
  const g = guest[locale]
  return (
    <InViewSection style={styles.page}>
      <HeroFrame paddingY={32}>
        <View style={styles.hero}>
          <View style={styles.ring}>
            <LightRing />
            <View style={[styles.face, { backgroundColor: alpha(palette.primary, 0.12) }]}>
              <LuvaIcon name="account" color={palette.primary} size={28} />
            </View>
          </View>
          <View style={styles.words}>
            <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
              {onRetry ? g.lostTitle : g.title}
            </Text>
            <Text style={[styles.note, { color: palette.mutedForeground }]}>
              {onRetry ? m.unavailable : m.profileSignIn}
            </Text>
          </View>
          {onRetry ? (
            <Button variant="secondary" label={m.retry} onPress={onRetry} style={styles.retry} />
          ) : (
            <View style={styles.actions}>
              <Button
                label={m.signIn}
                onPress={() => nav.open({ name: 'login' })}
                style={styles.action}
              />
              <Button
                variant="secondary"
                label={g.create}
                onPress={() => nav.open({ name: 'register' })}
                style={styles.action}
              />
            </View>
          )}
        </View>
      </HeroFrame>
      <Rise index={1}>
        <GuestPerks />
      </Rise>
    </InViewSection>
  )
}

const styles = StyleSheet.create({
  page: { gap: 32 },
  hero: { gap: 20 },
  ring: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center', justifyContent: 'center' },
  face: {
    width: FACE,
    height: FACE,
    borderRadius: FACE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { gap: 6 },
  title: { fontSize: 22, lineHeight: 27.5, fontWeight: '600' },
  note: { fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 12 },
  action: { flex: 1, height: 44, paddingHorizontal: 12 },
  retry: { alignSelf: 'flex-start', height: 44 },
})

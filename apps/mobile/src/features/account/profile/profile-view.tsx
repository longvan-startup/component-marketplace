/** Who is signed in, their plan and their settings, with the states before that. */
import { StyleSheet, View } from 'react-native'

import { InViewSection } from '../../../effects/in-view'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { Skeleton } from '../../../ui/controls/skeleton'
import { Rise } from '../account-motion'
import { GuestView } from '../guest/guest-view'
import { MembershipCard } from '../membership/membership-card'
import { ProfileHero } from './profile-hero'
import { ProfileSettings } from './profile-settings'

export function ProfileView() {
  const { locale } = useLocale()
  const m = account[locale]
  const { user, status, refresh } = useSession()

  if (status === 'loading') {
    return (
      <View accessibilityLabel={m.profileChecking} accessible style={styles.loading}>
        <Skeleton style={styles.heroBlock} />
        <Skeleton style={styles.cardBlock} />
      </View>
    )
  }
  if (user) {
    return (
      <InViewSection style={styles.page}>
        <ProfileHero user={user} />
        <Rise index={1}>
          <MembershipCard />
        </Rise>
        <Rise index={2}>
          <ProfileSettings user={user} />
        </Rise>
      </InViewSection>
    )
  }
  return <GuestView onRetry={status === 'unavailable' ? () => void refresh() : undefined} />
}

const styles = StyleSheet.create({
  loading: { gap: 24 },
  heroBlock: { height: 176, borderRadius: 16 },
  cardBlock: { height: 128, borderRadius: 16 },
  page: { gap: 32 },
})

/** Avatar, name, email with its verification, and the plan. */
import type { AuthUser } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useMembership } from '../../../shell/session/membership-context'
import { useTheme } from '../../../theme/theme-context'
import { Badge } from '../../../ui/controls/badge'
import { Text } from '../../../ui/typography/text'
import { ProfileAvatar } from '../avatar/profile-avatar'
import { HeroFrame } from './hero-frame'

const TIER_LABEL = { free: 'Free', pro: 'Pro' } as const

export function ProfileHero({ user }: { user: AuthUser }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = account[locale]
  const { view } = useMembership()
  const plan = view.kind === 'ready' ? view.membership.plan : null
  return (
    <HeroFrame paddingY={48}>
      <View style={styles.row}>
        <ProfileAvatar user={user} />
        <View style={styles.words}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[styles.name, { color: palette.foreground }]}
          >
            {user.name || user.email}
          </Text>
          <View style={styles.facts}>
            <Text numberOfLines={1} style={[styles.email, { color: palette.mutedForeground }]}>
              {user.email}
            </Text>
            <Badge
              tone={user.emailVerified ? 'success' : 'neutral'}
              label={user.emailVerified ? m.verified : m.unverified}
            />
            {plan ? (
              <Badge tone={plan === 'pro' ? 'accent' : 'neutral'} label={TIER_LABEL[plan]} />
            ) : null}
          </View>
        </View>
      </View>
    </HeroFrame>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  words: { flex: 1, minWidth: 0, gap: 6 },
  name: { fontSize: 22, lineHeight: 27.5, fontWeight: '600' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 6 },
  email: { fontSize: 13, lineHeight: 19.5, maxWidth: '100%' },
})

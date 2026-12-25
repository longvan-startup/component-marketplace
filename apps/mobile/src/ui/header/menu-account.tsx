/** Signed-in part of the menu: who it is, the account pages and sign-out. */
import type { AuthUser } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useNav } from '../../shell/nav/nav-context'
import { useSession } from '../../shell/session/session-context'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../typography/text'
import { UserAvatar } from '../user-avatar'
import { MenuRow, Reveal } from './menu-parts'

export function MenuAccount({
  user,
  index,
  t,
  go,
}: {
  user: AuthUser
  /** place of the first row in the entrance order */
  index: number
  t: SharedValue<number>
  /** closes the menu, then runs the action */
  go: (action: () => void) => () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale]
  const nav = useNav()
  const { pendingAction, signOut } = useSession()
  const signingOut = pendingAction !== null
  const here = nav.route?.name ?? nav.tab
  return (
    <View style={[styles.account, { borderTopColor: palette.border }]}>
      <Reveal index={index} t={t}>
        <View style={[styles.card, { backgroundColor: alpha(palette.muted, 0.6) }]}>
          <UserAvatar user={user} size={44} />
          <View style={styles.identity}>
            <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
              {user.name || user.email}
            </Text>
            <Text numberOfLines={1} style={[styles.email, { color: palette.mutedForeground }]}>
              {user.email}
            </Text>
          </View>
        </View>
      </Reveal>
      <Reveal index={index + 1} t={t}>
        <MenuRow
          icon="account"
          label={m.account}
          active={here === 'account'}
          onPress={go(() => nav.goTab('account'))}
        />
      </Reveal>
      <Reveal index={index + 2} t={t}>
        <MenuRow
          icon="shield"
          label={m.security}
          active={here === 'security'}
          onPress={go(() => nav.open({ name: 'security' }))}
        />
      </Reveal>
      <Reveal index={index + 3} t={t}>
        <MenuRow
          danger
          icon="sign-out"
          label={signingOut ? m.signingOut : m.signOut}
          disabled={signingOut}
          onPress={go(() => void signOut())}
        />
      </Reveal>
    </View>
  )
}

const styles = StyleSheet.create({
  account: { marginTop: 16, gap: 4, borderTopWidth: 1, paddingTop: 16 },
  card: {
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    padding: 12,
  },
  identity: { flex: 1 },
  name: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  email: { fontSize: 12, lineHeight: 16 },
})

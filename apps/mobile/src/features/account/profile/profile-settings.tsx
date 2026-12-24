/** Account settings: the name can be changed, the email cannot, the password lives on Security. */
import type { AuthUser } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Card } from '../../../ui/controls/card'
import { TextField } from '../../../ui/controls/form/field'
import { Text } from '../../../ui/typography/text'
import { ProfileNameField } from './profile-name-field'

export function ProfileSettings({ user }: { user: AuthUser }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = account[locale]
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {m.settingsTitle}
      </Text>
      <Card style={styles.card}>
        <ProfileNameField name={user.name} />
        <TextField
          label={m.emailLabel}
          value={user.email}
          readOnly
          style={{ color: palette.mutedForeground }}
        />
        <Text style={[styles.note, { color: palette.mutedForeground }]}>{m.settingsNote}</Text>
        <Button
          label={m.securityLink}
          onPress={() => nav.open({ name: 'security' })}
          style={styles.link}
        />
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  title: { fontSize: 18, lineHeight: 28, fontWeight: '600' },
  card: { gap: 16, padding: 24 },
  note: { fontSize: 14, lineHeight: 20 },
  link: { alignSelf: 'flex-start' },
})

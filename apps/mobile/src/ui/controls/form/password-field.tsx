/** Password field with a show or hide button at its right edge. */
import { type ComponentProps, useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'

import { authForms } from '../../../i18n/account/auth-forms'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../icons'
import { TextField } from './field'

export function PasswordField(props: Omit<ComponentProps<typeof TextField>, 'trailing'>) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = authForms[locale]
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={
        <Pressable
          onPress={() => setVisible((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={visible ? m.hidePassword : m.showPassword}
          style={styles.eye}
        >
          <LuvaIcon name={visible ? 'eye-off' : 'eye'} color={palette.mutedForeground} size={18} />
        </Pressable>
      }
    />
  )
}

const styles = StyleSheet.create({
  eye: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center' },
})

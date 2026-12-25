/** Email and password sign-in. A success goes home, like the web. */
import { useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import {
  type FieldErrors,
  hasErrors,
  validateCurrentPassword,
  validateEmail,
} from '../../data/auth/form-validation'
import { ApiClientError } from '../../data/http/api-client'
import { authForms } from '../../i18n/account/auth-forms'
import { useLocale } from '../../i18n/locale-context'
import { useNav } from '../../shell/nav/nav-context'
import { useSession } from '../../shell/session/session-context'
import { useTheme } from '../../theme/theme-context'
import { Button } from '../../ui/controls/button'
import { type FieldInput, TextField } from '../../ui/controls/form/field'
import { PasswordField } from '../../ui/controls/form/password-field'
import { StatusBanner } from '../../ui/controls/status-banner'
import { Text } from '../../ui/typography/text'

type Problem = 'wrongCredentials' | 'notVerified' | 'genericError'

function problemOf(error: unknown): Problem {
  const code = error instanceof ApiClientError ? error.code : undefined
  if (code === 'INVALID_EMAIL_OR_PASSWORD' || code === 'INVALID_EMAIL') return 'wrongCredentials'
  return code === 'EMAIL_NOT_VERIFIED' ? 'notVerified' : 'genericError'
}

export function SignInForm() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = authForms[locale]
  const nav = useNav()
  const { source, refresh } = useSession()
  const emailRef = useRef<FieldInput>(null)
  const passwordRef = useRef<FieldInput>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [errors, setErrors] = useState<FieldErrors<'email' | 'password'>>({})

  const submit = async () => {
    const found = {
      email: validateEmail(email, m.validation),
      password: validateCurrentPassword(password, m.validation),
    }
    setErrors(found)
    if (hasErrors(found)) {
      ;(found.email ? emailRef : passwordRef).current?.focus()
      return
    }
    setSubmitting(true)
    setProblem(null)
    try {
      await source.signIn(email.trim(), password)
      await refresh()
      nav.goTab('explore')
    } catch (error) {
      setProblem(problemOf(error))
      setSubmitting(false)
    }
  }

  return (
    <View style={styles.form}>
      <TextField
        ref={emailRef}
        label={m.email}
        error={errors.email}
        value={email}
        onChangeText={(value) => {
          setEmail(value)
          setErrors((current) => ({ ...current, email: undefined }))
        }}
        placeholder={m.emailPlaceholder}
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        ref={passwordRef}
        label={m.password}
        error={errors.password}
        value={password}
        onChangeText={(value) => {
          setPassword(value)
          setErrors((current) => ({ ...current, password: undefined }))
        }}
        placeholder={m.enterPassword}
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Pressable
        onPress={() => nav.open({ name: 'forgot' })}
        hitSlop={12}
        accessibilityRole="link"
        style={styles.forgot}
      >
        <Text style={[styles.forgotText, { color: palette.primary }]}>{m.forgot}</Text>
      </Pressable>
      {problem ? <StatusBanner variant="error">{m[problem]}</StatusBanner> : null}
      <Button size="lg" label={m.signIn} loading={submitting} onPress={submit} />
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: 20 },
  forgot: { alignSelf: 'flex-end', marginTop: -8 },
  forgotText: { fontSize: 13, lineHeight: 20, fontWeight: '500' },
})

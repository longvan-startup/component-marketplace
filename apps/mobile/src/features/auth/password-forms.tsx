/** Forgot-password and reset-password forms. */
import { useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validateNewPassword,
} from '../../data/auth/form-validation'
import { ApiClientError } from '../../data/http/api-client'
import { authForms } from '../../i18n/account/auth-forms'
import { useLocale } from '../../i18n/locale-context'
import { useSession } from '../../shell/session/session-context'
import { Button } from '../../ui/controls/button'
import { type FieldInput, TextField } from '../../ui/controls/form/field'
import { PasswordField } from '../../ui/controls/form/password-field'
import { StatusBanner } from '../../ui/controls/status-banner'

type State = 'idle' | 'submitting' | 'done'

export function ForgotPasswordForm() {
  const { locale } = useLocale()
  const m = authForms[locale]
  const { source } = useSession()
  const input = useRef<FieldInput>(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [failed, setFailed] = useState(false)
  const [state, setState] = useState<State>('idle')

  const submit = async () => {
    const found = validateEmail(email, m.validation)
    setError(found)
    if (found) {
      input.current?.focus()
      return
    }
    setState('submitting')
    setFailed(false)
    try {
      await source.requestPasswordReset(email.trim())
      setState('done')
    } catch {
      /* only the network or the server: an unknown email is never reported */
      setFailed(true)
      setState('idle')
    }
  }

  /* the same words whether or not the email exists */
  if (state === 'done') return <StatusBanner variant="success">{m.resetSent}</StatusBanner>
  return (
    <View style={styles.form}>
      <TextField
        ref={input}
        label={m.email}
        error={error}
        value={email}
        onChangeText={(value) => {
          setEmail(value)
          setError(undefined)
        }}
        placeholder={m.emailPlaceholder}
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="send"
        onSubmitEditing={submit}
      />
      {failed ? <StatusBanner variant="error">{m.genericError}</StatusBanner> : null}
      <Button label={m.sendResetLink} loading={state === 'submitting'} onPress={submit} />
    </View>
  )
}

export function ResetPasswordForm({ token }: { token: string }) {
  const { locale } = useLocale()
  const m = authForms[locale]
  const { source } = useSession()
  const input = useRef<FieldInput>(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [problem, setProblem] = useState<string | null>(null)
  const [state, setState] = useState<State>('idle')

  const submit = async () => {
    const found = validateNewPassword(password, m.validation)
    setError(found)
    if (found) {
      input.current?.focus()
      return
    }
    setState('submitting')
    setProblem(null)
    try {
      await source.resetPassword(token, password)
      setState('done')
    } catch (caught) {
      const code = caught instanceof ApiClientError ? caught.code : undefined
      const short = m.validation.passwordShort(MIN_PASSWORD_LENGTH)
      if (code === 'INVALID_TOKEN') setProblem(m.resetExpired)
      else setProblem(code === 'PASSWORD_TOO_SHORT' ? short : m.genericError)
      setState('idle')
    }
  }

  if (state === 'done') return <StatusBanner variant="success">{m.resetDone}</StatusBanner>
  return (
    <View style={styles.form}>
      <PasswordField
        ref={input}
        label={m.newPassword}
        error={error}
        value={password}
        onChangeText={(value) => {
          setPassword(value)
          setError(undefined)
        }}
        placeholder={m.minLength(MIN_PASSWORD_LENGTH)}
        autoComplete="new-password"
        maxLength={128}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      {problem ? <StatusBanner variant="error">{problem}</StatusBanner> : null}
      <Button label={m.resetSubmit} loading={state === 'submitting'} onPress={submit} />
    </View>
  )
}

const styles = StyleSheet.create({ form: { gap: 16 } })

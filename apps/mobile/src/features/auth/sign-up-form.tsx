/** Three-field sign-up. The email must be verified first, so it never signs in. */
import { useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  type FieldErrors,
  hasErrors,
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validateName,
  validateNewPassword,
} from '../../data/auth/form-validation'
import { ApiClientError } from '../../data/http/api-client'
import { authForms } from '../../i18n/account/auth-forms'
import { useLocale } from '../../i18n/locale-context'
import { useSession } from '../../shell/session/session-context'
import { Button } from '../../ui/controls/button'
import { Checkbox } from '../../ui/controls/form/checkbox'
import { type FieldInput, TextField } from '../../ui/controls/form/field'
import { PasswordField } from '../../ui/controls/form/password-field'
import { StatusBanner } from '../../ui/controls/status-banner'
import { SignUpDone } from './sign-up-done'

type Words = (typeof authForms)['vi']
type Field = 'name' | 'email' | 'password' | 'terms'

function messageOf(error: unknown, m: Words): string {
  const code = error instanceof ApiClientError ? error.code : undefined
  if (code?.startsWith('USER_ALREADY_EXISTS')) return m.alreadyExists
  if (code === 'INVALID_EMAIL') return m.validation.emailInvalid
  if (code === 'PASSWORD_TOO_SHORT') return m.validation.passwordShort(MIN_PASSWORD_LENGTH)
  return code === 'PASSWORD_TOO_LONG' ? m.passwordTooLong : m.genericError
}

export function SignUpForm() {
  const { locale } = useLocale()
  const m = authForms[locale]
  const { source } = useSession()
  const nameRef = useRef<FieldInput>(null)
  const emailRef = useRef<FieldInput>(null)
  const passwordRef = useRef<FieldInput>(null)
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [state, setState] = useState<'idle' | 'submitting' | 'done'>('idle')
  const [problem, setProblem] = useState<string | null>(null)

  const change = (field: 'name' | 'email' | 'password') => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }
  const submit = async () => {
    const found: FieldErrors<Field> = {
      name: validateName(values.name, m.validation),
      email: validateEmail(values.email, m.validation),
      password: validateNewPassword(values.password, m.validation),
      terms: agreed ? undefined : m.validation.terms,
    }
    setErrors(found)
    if (hasErrors(found)) {
      const first = found.name ? nameRef : found.email ? emailRef : found.password && passwordRef
      if (first) first.current?.focus()
      return
    }
    setState('submitting')
    setProblem(null)
    try {
      await source.signUp({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      setState('done')
    } catch (error) {
      setProblem(messageOf(error, m))
      setState('idle')
    }
  }

  if (state === 'done') return <SignUpDone email={values.email.trim()} />
  return (
    <View style={styles.form}>
      <TextField
        ref={nameRef}
        label={m.name}
        error={errors.name}
        value={values.name}
        onChangeText={change('name')}
        placeholder={m.namePlaceholder}
        autoComplete="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <TextField
        ref={emailRef}
        label={m.email}
        error={errors.email}
        value={values.email}
        onChangeText={change('email')}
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
        value={values.password}
        onChangeText={change('password')}
        placeholder={m.minLength(MIN_PASSWORD_LENGTH)}
        autoComplete="new-password"
        maxLength={128}
      />
      {problem ? <StatusBanner variant="error">{problem}</StatusBanner> : null}
      <Checkbox
        checked={agreed}
        error={errors.terms}
        label={m.agree}
        onChange={(next) => {
          setAgreed(next)
          setErrors((current) => ({ ...current, terms: undefined }))
        }}
      />
      <Button size="lg" label={m.createAccount} loading={state === 'submitting'} onPress={submit} />
    </View>
  )
}

const styles = StyleSheet.create({ form: { gap: 20 } })

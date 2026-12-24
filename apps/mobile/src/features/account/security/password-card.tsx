/** Change password: this device stays signed in, the others have to sign in again. */
import { useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  type FieldErrors,
  hasErrors,
  validateNewPassword,
} from '../../../data/auth/form-validation'
import { ApiClientError } from '../../../data/http/api-client'
import { account } from '../../../i18n/account/account'
import { authForms } from '../../../i18n/account/auth-forms'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { Button } from '../../../ui/controls/button'
import { Card } from '../../../ui/controls/card'
import { type FieldInput, TextField } from '../../../ui/controls/form/field'
import { StatusBanner } from '../../../ui/controls/status-banner'
import { SectionHeading } from '../section-heading'

type Field = 'current' | 'next' | 'confirm'
const EMPTY = { current: '', next: '', confirm: '' }

function messageOf(error: unknown, m: (typeof account)['vi']): string {
  const code = error instanceof ApiClientError ? error.code : undefined
  if (code === 'INVALID_PASSWORD') return m.wrongCurrent
  if (code === 'PASSWORD_TOO_SHORT') return m.newTooShort
  return code === 'PASSWORD_TOO_LONG' ? m.newTooLong : m.changeFailed
}

export function PasswordCard() {
  const { locale } = useLocale()
  const m = account[locale]
  const { source, pendingAction } = useSession()
  const currentRef = useRef<FieldInput>(null)
  const nextRef = useRef<FieldInput>(null)
  const confirmRef = useRef<FieldInput>(null)
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [state, setState] = useState<'idle' | 'busy' | 'changed'>('idle')
  const [problem, setProblem] = useState<string | null>(null)
  const locked = state === 'busy' || pendingAction !== null

  const submit = async () => {
    setProblem(null)
    setState('idle')
    const mismatch = values.next !== values.confirm ? m.mismatch : undefined
    const found: FieldErrors<Field> = {
      current: values.current ? undefined : m.enterCurrent,
      next: validateNewPassword(values.next, authForms[locale].validation),
      confirm: values.confirm ? mismatch : m.enterConfirm,
    }
    setErrors(found)
    if (hasErrors(found)) {
      const first = found.current ? currentRef : found.next ? nextRef : confirmRef
      first.current?.focus()
      return
    }
    setState('busy')
    try {
      await source.changePassword(values.current, values.next)
      setValues(EMPTY)
      setState('changed')
    } catch (error) {
      setProblem(messageOf(error, m))
      setState('idle')
    }
  }
  const field = (name: Field) => ({
    value: values[name],
    error: errors[name],
    maxLength: 128,
    editable: !locked,
    secureTextEntry: true,
    autoCapitalize: 'none' as const,
    autoCorrect: false,
    onChangeText: (value: string) => {
      setValues((current) => ({ ...current, [name]: value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })

  return (
    <Card style={styles.card}>
      <SectionHeading icon="key" title={m.changeTitle} note={m.changeNote} />
      <View style={styles.form}>
        <TextField
          ref={currentRef}
          label={m.current}
          autoComplete="current-password"
          returnKeyType="next"
          onSubmitEditing={() => nextRef.current?.focus()}
          {...field('current')}
        />
        <TextField
          ref={nextRef}
          label={m.newPassword}
          hint={m.hint}
          autoComplete="new-password"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          {...field('next')}
        />
        <TextField
          ref={confirmRef}
          label={m.confirm}
          autoComplete="new-password"
          returnKeyType="done"
          onSubmitEditing={() => void submit()}
          {...field('confirm')}
        />
        {problem ? <StatusBanner variant="error">{problem}</StatusBanner> : null}
        {state === 'changed' ? <StatusBanner variant="success">{m.changed}</StatusBanner> : null}
        <Button
          size="lg"
          label={m.changeTitle}
          loading={state === 'busy'}
          disabled={pendingAction !== null}
          onPress={() => void submit()}
        />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({ card: { gap: 24 }, form: { gap: 20 } })

'use client'

import {
  type ApiMode,
  getAuthSource,
  ResetPasswordError,
} from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { Field } from '@marketplace/web-kit/ui/field'
import { PasswordInput } from '@marketplace/web-kit/ui/password-input'
/**
 * Reset-password form — client island. The page (Server Component) already
 * read `token`/`error` from its own query string (Better Auth's GET
 * `/reset-password/:token` callback put them there — see
 * apps/api/AUTH.md); this component only drives the POST submit + states.
 */
import { useId, useState } from 'react'
import { MIN_PASSWORD_LENGTH, validateNewPassword } from '../../../features/auth/form-validation'
import { useMessages } from '../../../i18n/client'

type FormState = { kind: 'idle' | 'submitting' | 'done' | 'error'; message?: string }

export function ResetPasswordForm({ token, apiMode }: { token: string; apiMode: ApiMode }) {
  const passwordId = useId()
  const m = useMessages().authForms
  const [password, setPassword] = useState('')
  const [state, setState] = useState<FormState>({ kind: 'idle' })
  const [passwordError, setPasswordError] = useState<string | undefined>()

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateNewPassword(password, m.validation)
    setPasswordError(found)
    if (found) {
      requestAnimationFrame(() => document.getElementById(passwordId)?.focus())
      return
    }
    setState({ kind: 'submitting' })
    try {
      await getAuthSource(apiMode).resetPassword(token, password)
      setState({ kind: 'done' })
    } catch (error) {
      if (error instanceof ResetPasswordError && error.code === 'INVALID_TOKEN') {
        setState({ kind: 'error', message: m.resetExpired })
        return
      }
      if (error instanceof ResetPasswordError && error.code === 'PASSWORD_TOO_SHORT') {
        const message = m.validation.passwordShort(MIN_PASSWORD_LENGTH)
        setState({ kind: 'error', message })
        return
      }
      setState({ kind: 'error', message: m.genericError })
    }
  }

  if (state.kind === 'done') {
    return <AuthStatusBanner variant="success">{m.resetDone}</AuthStatusBanner>
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label={m.newPassword} htmlFor={passwordId} error={passwordError}>
        <PasswordInput
          id={passwordId}
          aria-invalid={Boolean(passwordError)}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setPasswordError(undefined)
          }}
          placeholder={m.minLength(MIN_PASSWORD_LENGTH)}
        />
      </Field>
      {state.kind === 'error' && (
        <AuthStatusBanner variant="error">{state.message}</AuthStatusBanner>
      )}
      <Button type="submit" loading={state.kind === 'submitting'}>
        {m.resetSubmit}
      </Button>
    </form>
  )
}

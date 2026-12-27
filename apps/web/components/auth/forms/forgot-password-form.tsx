'use client'

import { type ApiMode, getAuthSource } from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { Field } from '@marketplace/web-kit/ui/field'
import { Input } from '@marketplace/web-kit/ui/input'
/**
 * Forgot-password form — client island (needs submit state). Renders the
 * exact same generic message regardless of whether the email exists, which
 * `createHttpAuthSource` already gets for free from Better Auth's own
 * non-leaking response (see features/auth/auth-source.ts) — this component
 * never has to decide what to hide.
 */
import { useId, useState } from 'react'
import { validateEmail } from '../../../features/auth/form-validation'
import { resetPasswordCallbackUrl } from '../../../features/auth/safe-callback-url'
import { useMessages } from '../../../i18n/client'

type FormState = { kind: 'idle' | 'submitting' | 'done' | 'error'; message?: string }

export function ForgotPasswordForm({ apiMode }: { apiMode: ApiMode }) {
  const emailId = useId()
  const m = useMessages().authForms
  const [email, setEmail] = useState('')
  const [state, setState] = useState<FormState>({ kind: 'idle' })
  const [emailError, setEmailError] = useState<string | undefined>()

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateEmail(email, m.validation)
    setEmailError(found)
    if (found) {
      requestAnimationFrame(() => document.getElementById(emailId)?.focus())
      return
    }
    setState({ kind: 'submitting' })
    try {
      await getAuthSource(apiMode).requestPasswordReset(email.trim(), resetPasswordCallbackUrl())
      // Our own wording, so it follows the page's language.
      setState({ kind: 'done', message: m.resetSent })
    } catch {
      // Network/server failure only — the backend itself never reports
      // "email not found" as an error (non-leaking by design).
      setState({ kind: 'error', message: m.genericError })
    }
  }

  if (state.kind === 'done') {
    return <AuthStatusBanner variant="success">{state.message}</AuthStatusBanner>
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label={m.email} htmlFor={emailId} error={emailError}>
        <Input
          id={emailId}
          type="email"
          aria-invalid={Boolean(emailError)}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setEmailError(undefined)
          }}
          placeholder={m.emailPlaceholder}
        />
      </Field>
      {state.kind === 'error' && (
        <AuthStatusBanner variant="error">{state.message}</AuthStatusBanner>
      )}
      <Button type="submit" loading={state.kind === 'submitting'}>
        {m.sendResetLink}
      </Button>
    </form>
  )
}

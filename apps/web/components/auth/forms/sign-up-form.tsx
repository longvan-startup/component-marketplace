'use client'

import {
  type ApiMode,
  AuthRequestError,
  getAuthSource,
} from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { Checkbox } from '@marketplace/web-kit/ui/checkbox'
import { Field } from '@marketplace/web-kit/ui/field'
import { Input } from '@marketplace/web-kit/ui/input'
import { PasswordInput } from '@marketplace/web-kit/ui/password-input'
/**
 * Sign-up form — client island for Figma "Đăng ký" (154:5839). The API
 * requires email verification, so a successful sign-up never signs the user
 * in: we show a "check your inbox" banner, and leave once the link is used.
 */
import { useEffect, useId, useState } from 'react'
import {
  type FieldErrors,
  hasErrors,
  validateEmail,
  validateName,
  validateNewPassword,
} from '../../../features/auth/form-validation'
import { verifyEmailCallbackUrl } from '../../../features/auth/safe-callback-url'
import { useMessages } from '../../../i18n/client'
import { useVerifiedRedirect } from '../use-verified-redirect'
import { focusFirstInvalid } from './focus-first-invalid'

const RESEND_COOLDOWN_SECONDS = 30

type Words = ReturnType<typeof useMessages>['authForms']

function signUpErrorMessage(error: unknown, m: Words): string {
  if (error instanceof AuthRequestError) {
    if (error.code?.startsWith('USER_ALREADY_EXISTS')) {
      return m.alreadyExists
    }
    if (error.code === 'INVALID_EMAIL') return m.validation.emailInvalid
    if (error.code === 'PASSWORD_TOO_SHORT') return m.validation.passwordShort(8)
    if (error.code === 'PASSWORD_TOO_LONG') return m.passwordTooLong
  }
  return m.genericError
}

type SignUpField = 'name' | 'email' | 'password' | 'terms'

type FormState = { kind: 'idle' | 'submitting' | 'done' | 'error'; message?: string }

export function SignUpForm({ apiMode }: { apiMode: ApiMode }) {
  const m = useMessages().authForms
  const nameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState<FieldErrors<SignUpField>>({})
  const termsId = useId()
  const [state, setState] = useState<FormState>({ kind: 'idle' })
  const [resend, setResend] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [cooldown, setCooldown] = useState(0)
  useVerifiedRedirect(state.kind === 'done' && apiMode === 'live', apiMode)

  // Đếm ngược 30 giây sau mỗi lần bấm gửi lại, để tránh spam email.
  useEffect(() => {
    if (cooldown === 0) return
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function resendLink() {
    setCooldown(RESEND_COOLDOWN_SECONDS)
    setResend('sending')
    try {
      await getAuthSource(apiMode).resendVerificationEmail(email.trim(), verifyEmailCallbackUrl())
      setResend('sent')
    } catch {
      setResend('error')
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found: FieldErrors<SignUpField> = {
      name: validateName(name, m.validation),
      email: validateEmail(email, m.validation),
      password: validateNewPassword(password, m.validation),
      terms: agreed ? undefined : m.validation.terms,
    }
    setErrors(found)
    if (hasErrors(found)) {
      /* the inputs are marked invalid on the next render, so look after it */
      requestAnimationFrame(() => focusFirstInvalid([nameId, emailId, passwordId, termsId]))
      return
    }
    setState({ kind: 'submitting' })
    try {
      await getAuthSource(apiMode).signUp(
        { name: name.trim(), email: email.trim(), password },
        verifyEmailCallbackUrl(),
      )
      setState({ kind: 'done' })
    } catch (caught) {
      setState({ kind: 'error', message: signUpErrorMessage(caught, m) })
    }
  }

  if (state.kind === 'done') {
    return (
      <div className="flex flex-col gap-4">
        <AuthStatusBanner variant="success">
          {apiMode === 'live' ? m.created(email.trim()) : m.demoMode}
        </AuthStatusBanner>
        {apiMode === 'live' && (
          <>
            <Button
              variant="secondary"
              loading={resend === 'sending'}
              disabled={cooldown > 0}
              onClick={resendLink}
            >
              {cooldown > 0 ? m.resendIn(cooldown) : m.resend}
            </Button>
            {resend === 'sent' && (
              <p className="text-center text-xs text-muted-foreground">{m.resent}</p>
            )}
            {resend === 'error' && (
              <AuthStatusBanner variant="error">{m.genericError}</AuthStatusBanner>
            )}
          </>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field label={m.name} htmlFor={nameId} error={errors.name}>
        <Input
          id={nameId}
          type="text"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setErrors((prev) => ({ ...prev, name: undefined }))
          }}
          placeholder={m.namePlaceholder}
        />
      </Field>
      <Field label={m.email} htmlFor={emailId} error={errors.email}>
        <Input
          id={emailId}
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setErrors((prev) => ({ ...prev, email: undefined }))
          }}
          placeholder={m.emailPlaceholder}
        />
      </Field>
      <Field label={m.password} htmlFor={passwordId} error={errors.password}>
        <PasswordInput
          id={passwordId}
          autoComplete="new-password"
          maxLength={128}
          aria-invalid={Boolean(errors.password)}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setErrors((prev) => ({ ...prev, password: undefined }))
          }}
          placeholder={m.minLength(8)}
        />
      </Field>
      {state.kind === 'error' && (
        <AuthStatusBanner variant="error">{state.message}</AuthStatusBanner>
      )}
      <Checkbox
        id={termsId}
        checked={agreed}
        error={errors.terms}
        onChange={(event) => {
          setAgreed(event.target.checked)
          setErrors((prev) => ({ ...prev, terms: undefined }))
        }}
        label={m.agree}
      />
      <Button type="submit" size="lg" className="w-full" loading={state.kind === 'submitting'}>
        {m.createAccount}
      </Button>
    </form>
  )
}

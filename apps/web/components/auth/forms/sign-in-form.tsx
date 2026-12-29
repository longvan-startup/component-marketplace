'use client'

import {
  type ApiMode,
  AuthRequestError,
  getAuthSource,
} from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { Field } from '@marketplace/web-kit/ui/field'
import { Input } from '@marketplace/web-kit/ui/input'
import { PasswordInput } from '@marketplace/web-kit/ui/password-input'
/**
 * Sign-in form — client island for Figma "Đăng nhập" (154:6050). On success
 * Better Auth sets the session cookie; we go home and refresh so the NavBar
 * re-reads the session. Error text is chosen from the Better Auth `code`.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import {
  type FieldErrors,
  hasErrors,
  validateCurrentPassword,
  validateEmail,
} from '../../../features/auth/form-validation'
import { verifyEmailCallbackUrl } from '../../../features/auth/safe-callback-url'
import { useMessages } from '../../../i18n/client'
import { useVerifiedRedirect } from '../use-verified-redirect'
import { focusFirstInvalid } from './focus-first-invalid'

type Words = ReturnType<typeof useMessages>['authForms']

function signInErrorMessage(error: unknown, m: Words): string {
  if (error instanceof AuthRequestError) {
    if (error.code === 'INVALID_EMAIL_OR_PASSWORD' || error.code === 'INVALID_EMAIL') {
      return m.wrongCredentials
    }
    if (error.code === 'EMAIL_NOT_VERIFIED') {
      return m.notVerified
    }
  }
  return m.genericError
}

export function SignInForm({ apiMode }: { apiMode: ApiMode }) {
  const router = useRouter()
  const m = useMessages().authForms
  const emailId = useId()
  const passwordId = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<FieldErrors<'email' | 'password'>>({})
  /* an unverified account gets a fresh link, so this page waits for it too */
  const [unverified, setUnverified] = useState(false)
  useVerifiedRedirect(unverified, apiMode)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found: FieldErrors<'email' | 'password'> = {
      email: validateEmail(email, m.validation),
      password: validateCurrentPassword(password, m.validation),
    }
    setErrors(found)
    if (hasErrors(found)) {
      requestAnimationFrame(() => focusFirstInvalid([emailId, passwordId]))
      return
    }
    setSubmitting(true)
    setError(null)
    setUnverified(false)
    try {
      await getAuthSource(apiMode).signIn(email.trim(), password, verifyEmailCallbackUrl())
      router.push('/')
      router.refresh()
    } catch (caught) {
      setError(signInErrorMessage(caught, m))
      setUnverified(caught instanceof AuthRequestError && caught.code === 'EMAIL_NOT_VERIFIED')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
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
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setErrors((prev) => ({ ...prev, password: undefined }))
          }}
          placeholder={m.enterPassword}
        />
      </Field>
      <Link
        href="/forgot-password"
        className="-mt-2 w-fit self-end rounded-sm text-[13px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {m.forgot}
      </Link>
      {error && <AuthStatusBanner variant="error">{error}</AuthStatusBanner>}
      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        {m.signIn}
      </Button>
    </form>
  )
}

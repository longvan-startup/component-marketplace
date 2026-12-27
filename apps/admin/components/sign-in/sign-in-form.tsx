'use client'

import { type ApiMode, getAuthSource } from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { Field } from '@marketplace/web-kit/ui/field'
import { Input } from '@marketplace/web-kit/ui/input'
import { PasswordInput } from '@marketplace/web-kit/ui/password-input'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import { useMarketplaceUrl } from '../../features/config/marketplace-url'
import {
  checkSignIn,
  type SignInErrors,
  type SignInFailure,
  signInFailure,
} from '../../features/sign-in/sign-in-errors'
import { useMessages } from '../../i18n/client'

/* Email and password only: Google and GitHub send people back to the
   marketplace domain, so their session never reaches this one. */
export function SignInForm({ apiMode }: { apiMode: ApiMode }) {
  const router = useRouter()
  const m = useMessages().signIn
  const marketplaceUrl = useMarketplaceUrl()
  const emailId = useId()
  const passwordId = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<SignInFailure | null>(null)
  const [errors, setErrors] = useState<SignInErrors>({})

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = checkSignIn(email, password)
    setErrors(found)
    if (found.email || found.password) {
      document.getElementById(found.email ? emailId : passwordId)?.focus()
      return
    }
    setSubmitting(true)
    setFailure(null)
    try {
      await getAuthSource(apiMode).signIn(email.trim(), password)
      router.replace('/')
    } catch (error) {
      setFailure(signInFailure(error))
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field label={m.email} htmlFor={emailId} error={errors.email && m[errors.email]}>
        <Input
          id={emailId}
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setErrors((current) => ({ ...current, email: undefined }))
          }}
        />
      </Field>
      <Field label={m.password} htmlFor={passwordId} error={errors.password && m[errors.password]}>
        <PasswordInput
          id={passwordId}
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setErrors((current) => ({ ...current, password: undefined }))
          }}
        />
      </Field>
      {failure ? <AuthStatusBanner variant="error">{m[failure]}</AuthStatusBanner> : null}
      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        {m.submit}
      </Button>
      <p className="text-[13px] text-muted-foreground">
        {m.passwordHint}{' '}
        <a
          href={`${marketplaceUrl}/forgot-password`}
          className="rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {m.forgot}
        </a>
      </p>
    </form>
  )
}

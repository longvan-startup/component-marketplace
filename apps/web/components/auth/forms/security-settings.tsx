'use client'

import { changePasswordRequestSchema } from '@marketplace/shared'
import {
  type ApiMode,
  AuthRequestError,
  getAuthSource,
} from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { Button, buttonClasses } from '@marketplace/web-kit/ui/button'
import { Card } from '@marketplace/web-kit/ui/card'
import { Field } from '@marketplace/web-kit/ui/field'
import { Input } from '@marketplace/web-kit/ui/input'
import Link from 'next/link'
import { useEffect, useId, useState } from 'react'
import {
  type FieldErrors,
  hasErrors,
  validateNewPassword,
} from '../../../features/auth/form-validation'
import { useMessages } from '../../../i18n/client'
import { IconDevices, IconKey } from '../../account/account-icons'
import { SectionHeading } from '../../account/section-heading'
import { focusFirstInvalid } from './focus-first-invalid'

type PasswordField = 'current' | 'new' | 'confirm'

type Words = ReturnType<typeof useMessages>['account']

function passwordChangeError(error: unknown, m: Words): string {
  if (error instanceof AuthRequestError) {
    if (error.code === 'INVALID_PASSWORD') return m.wrongCurrent
    if (error.code === 'PASSWORD_TOO_SHORT') return m.newTooShort
    if (error.code === 'PASSWORD_TOO_LONG') return m.newTooLong
  }
  return m.changeFailed
}

export function SecuritySettings({ apiMode }: { apiMode: ApiMode }) {
  const { account: m, authForms } = useMessages()
  const currentPasswordId = useId()
  const newPasswordId = useId()
  const confirmPasswordId = useId()
  const { user, status, pendingAction, refreshSession, signOutEverywhere } = useNavSession()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSubmitting, setPasswordSubmitting] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [errors, setErrors] = useState<FieldErrors<PasswordField>>({})
  const [passwordChanged, setPasswordChanged] = useState(false)
  const [confirmingSignOutEverywhere, setConfirmingSignOutEverywhere] = useState(false)
  const [signedOutEverywhere, setSignedOutEverywhere] = useState(false)

  useEffect(() => {
    if (status === 'authenticated') return
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }, [status])

  async function submitPasswordChange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError(null)
    setPasswordChanged(false)

    const found: FieldErrors<PasswordField> = {
      current: currentPassword ? undefined : m.enterCurrent,
      new: validateNewPassword(newPassword, authForms.validation),
      confirm: !confirmPassword
        ? m.enterConfirm
        : newPassword !== confirmPassword
          ? m.mismatch
          : undefined,
    }
    setErrors(found)
    if (hasErrors(found)) {
      requestAnimationFrame(() =>
        focusFirstInvalid([currentPasswordId, newPasswordId, confirmPasswordId]),
      )
      return
    }
    const request = changePasswordRequestSchema.safeParse({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    })
    if (!request.success) {
      setPasswordError(m.lengthRule)
      return
    }

    setPasswordSubmitting(true)
    try {
      await getAuthSource(apiMode).changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordChanged(true)
    } catch (error) {
      setPasswordError(passwordChangeError(error, m))
    } finally {
      setPasswordSubmitting(false)
    }
  }

  async function confirmSignOutEverywhere() {
    const succeeded = await signOutEverywhere()
    if (succeeded) {
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSignedOutEverywhere(true)
      setConfirmingSignOutEverywhere(false)
    }
  }

  if (status === 'loading') {
    return <AuthStatusBanner variant="info">{m.checking}</AuthStatusBanner>
  }

  if (status === 'unavailable') {
    return (
      <div className="flex flex-col items-start gap-4">
        <AuthStatusBanner variant="error">{m.unavailable}</AuthStatusBanner>
        <Button variant="secondary" className="min-h-11" onClick={() => void refreshSession()}>
          {m.retry}
        </Button>
      </div>
    )
  }

  if (!user) {
    return (
      <Card className="flex flex-col items-start gap-4 p-5 sm:p-6">
        {signedOutEverywhere ? (
          <AuthStatusBanner variant="success">{m.signedOutAll}</AuthStatusBanner>
        ) : null}
        <p className="text-sm text-muted-foreground">{m.signInPrompt}</p>
        <Link
          href="/login"
          className={buttonClasses({ variant: 'primary', size: 'md', className: 'min-h-11' })}
        >
          {m.signIn}
        </Link>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <Card className="scroll-mt-24 p-5 sm:p-6" id="password">
        <section aria-labelledby="change-password-heading" className="flex flex-col gap-6">
          <SectionHeading
            id="change-password-heading"
            icon={<IconKey />}
            title={m.changeTitle}
            note={m.changeNote}
          />

          <form onSubmit={submitPasswordChange} noValidate className="flex flex-col gap-5">
            <Field label={m.current} htmlFor={currentPasswordId} error={errors.current}>
              <Input
                id={currentPasswordId}
                type="password"
                autoComplete="current-password"
                maxLength={128}
                disabled={passwordSubmitting || pendingAction !== null}
                aria-invalid={Boolean(errors.current)}
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value)
                  setErrors((prev) => ({ ...prev, current: undefined }))
                }}
              />
            </Field>
            <Field label={m.newPassword} htmlFor={newPasswordId} hint={m.hint} error={errors.new}>
              <Input
                id={newPasswordId}
                type="password"
                autoComplete="new-password"
                maxLength={128}
                disabled={passwordSubmitting || pendingAction !== null}
                aria-invalid={Boolean(errors.new)}
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value)
                  setErrors((prev) => ({ ...prev, new: undefined }))
                }}
              />
            </Field>
            <Field label={m.confirm} htmlFor={confirmPasswordId} error={errors.confirm}>
              <Input
                id={confirmPasswordId}
                type="password"
                autoComplete="new-password"
                maxLength={128}
                disabled={passwordSubmitting || pendingAction !== null}
                aria-invalid={Boolean(errors.confirm)}
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  setErrors((prev) => ({ ...prev, confirm: undefined }))
                }}
              />
            </Field>
            {passwordError ? (
              <AuthStatusBanner variant="error">{passwordError}</AuthStatusBanner>
            ) : null}
            {passwordChanged ? (
              <AuthStatusBanner variant="success">{m.changed}</AuthStatusBanner>
            ) : null}
            <Button
              type="submit"
              size="lg"
              className="w-full sm:w-fit"
              disabled={pendingAction !== null}
              loading={passwordSubmitting}
            >
              {m.changeTitle}
            </Button>
          </form>
        </section>
      </Card>

      <Card className="scroll-mt-24 p-5 sm:p-6" id="sessions">
        <section aria-labelledby="sign-out-everywhere-heading" className="flex flex-col gap-5">
          <SectionHeading
            id="sign-out-everywhere-heading"
            icon={<IconDevices />}
            title={m.sessions}
            note={m.sessionsNote}
          />
          {confirmingSignOutEverywhere ? (
            <div className="flex flex-col items-start gap-3">
              <p className="text-sm font-medium">{m.askAll}</p>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="danger"
                  className="min-h-11"
                  disabled={passwordSubmitting || pendingAction !== null}
                  loading={pendingAction === 'signOutEverywhere'}
                  onClick={() => void confirmSignOutEverywhere()}
                >
                  {m.confirmAll}
                </Button>
                <Button
                  variant="secondary"
                  className="min-h-11"
                  disabled={passwordSubmitting || pendingAction !== null}
                  onClick={() => setConfirmingSignOutEverywhere(false)}
                >
                  {m.cancel}
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="danger"
              className="min-h-11"
              disabled={passwordSubmitting || pendingAction !== null}
              onClick={() => setConfirmingSignOutEverywhere(true)}
            >
              {m.signOutAll}
            </Button>
          )}
        </section>
      </Card>
    </div>
  )
}

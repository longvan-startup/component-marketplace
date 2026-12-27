'use client'

import { type CreatePatResponse, createPatRequestSchema } from '@marketplace/shared'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { Field } from '@marketplace/web-kit/ui/field'
import { INPUT_CLASSES, Input } from '@marketplace/web-kit/ui/input'
import { useId, useState } from 'react'
import type { TokenSource } from '../../../features/tokens/token-source'
import { useMessages } from '../../../i18n/client'

const EXPIRY_DAYS = [30, 90, 180, 365] as const
const NAME_MAX = 100

/**
 * Asks for a name and an expiry, then creates the token.
 * @param source Where the token is created.
 * @param onCreated Receives the new token with its plain text, shown once.
 */
export function TokenCreateForm({
  source,
  onCreated,
}: {
  source: TokenSource
  onCreated: (created: CreatePatResponse) => void
}) {
  const m = useMessages().tokens
  const nameId = useId()
  const expiryId = useId()
  const [name, setName] = useState('')
  const [expiry, setExpiry] = useState<string>('90')
  const [nameError, setNameError] = useState<string>()
  const [failed, setFailed] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFailed(false)
    const request = createPatRequestSchema.safeParse({
      name,
      ...(expiry ? { expiresInDays: Number(expiry) } : {}),
    })
    if (!request.success) {
      setNameError(name.trim().length > NAME_MAX ? m.nameTooLong : m.nameRequired)
      return
    }
    setNameError(undefined)
    setSubmitting(true)
    try {
      onCreated(await source.create(request.data))
      setName('')
    } catch {
      setFailed(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <h3 className="text-base font-semibold">{m.createTitle}</h3>
      <Field label={m.name} htmlFor={nameId} hint={m.nameHint} error={nameError}>
        <Input
          id={nameId}
          autoComplete="off"
          disabled={submitting}
          aria-invalid={Boolean(nameError)}
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setNameError(undefined)
          }}
        />
      </Field>
      <Field label={m.expiry} htmlFor={expiryId}>
        <select
          id={expiryId}
          disabled={submitting}
          value={expiry}
          onChange={(event) => setExpiry(event.target.value)}
          className={INPUT_CLASSES}
        >
          {EXPIRY_DAYS.map((days) => (
            <option key={days} value={days}>
              {m.days(days)}
            </option>
          ))}
          <option value="">{m.never}</option>
        </select>
      </Field>
      {failed ? <AuthStatusBanner variant="error">{m.createFailed}</AuthStatusBanner> : null}
      <Button type="submit" size="lg" className="w-full sm:w-fit" loading={submitting}>
        {m.create}
      </Button>
    </form>
  )
}

'use client'

import type { AuthUser } from '@marketplace/shared'
import Link from 'next/link'
import { useId } from 'react'
import { useMessages } from '../../../i18n/client'
import { buttonClasses } from '../../ui/button'
import { Card } from '../../ui/card'
import { Field } from '../../ui/field'
import { Input } from '../../ui/input'

/* Figma "Cài đặt tài khoản" (264:5394). Name and email are shown, not yet
   editable: saving a new name or photo waits for its request contract in
   @marketplace/shared. The password lives on the security page, linked here. */
export function ProfileSettings({ user }: { user: AuthUser }) {
  const m = useMessages().account
  const nameId = useId()
  const emailId = useId()
  return (
    <section data-profile-rise="" className="flex flex-col gap-4 motion-safe:opacity-0">
      <h2 className="text-lg font-semibold text-foreground">{m.settingsTitle}</h2>
      <Card className="flex flex-col gap-4 p-6">
        <div className="flex w-full max-w-[500px] flex-col gap-4">
          <Field label={m.nameLabel} htmlFor={nameId}>
            <Input id={nameId} value={user.name} readOnly className="text-muted-foreground" />
          </Field>
          <Field label={m.emailLabel} htmlFor={emailId}>
            <Input id={emailId} value={user.email} readOnly className="text-muted-foreground" />
          </Field>
          <p className="text-sm text-muted-foreground">{m.settingsNote}</p>
        </div>
        <Link href="/account/security" className={buttonClasses({ className: 'w-fit' })}>
          {m.securityLink}
        </Link>
      </Card>
    </section>
  )
}

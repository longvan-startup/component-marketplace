'use client'

import type { AuthUser } from '@marketplace/shared'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { Card } from '@marketplace/web-kit/ui/card'
import { Field } from '@marketplace/web-kit/ui/field'
import { Input } from '@marketplace/web-kit/ui/input'
import Link from 'next/link'
import { useId } from 'react'
import { useMessages } from '../../../i18n/client'
import { ProfileNameField } from './profile-name-field'

/* Figma "Cài đặt tài khoản" (264:5394). The name can be changed here; the
   email cannot. The photo is changed from the avatar in the hero, and the
   password on the security page, linked here. */
export function ProfileSettings({
  user,
  apiMode,
  onUserChange,
}: {
  user: AuthUser
  apiMode: ApiMode
  onUserChange: (patch: Partial<Pick<AuthUser, 'name' | 'image'>>) => void
}) {
  const m = useMessages().account
  const emailId = useId()
  return (
    <section data-profile-rise="" className="flex flex-col gap-4 motion-safe:opacity-0">
      <h2 className="text-lg font-semibold text-foreground">{m.settingsTitle}</h2>
      <Card className="flex flex-col gap-4 p-6">
        <div className="flex w-full max-w-[500px] flex-col gap-4">
          <ProfileNameField name={user.name} apiMode={apiMode} onSaved={onUserChange} />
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

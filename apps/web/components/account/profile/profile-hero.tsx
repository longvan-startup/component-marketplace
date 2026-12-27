'use client'

import type { AuthUser } from '@marketplace/shared'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { Badge } from '@marketplace/web-kit/ui/badge'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { ProfileAvatar } from '../avatar/profile-avatar'
import { ProfileMarks } from './profile-marks'

/* The plan shown next to the email; nothing while it is still loading. */
export type ProfilePlan = 'free' | 'pro' | null

/* Figma "Profile Hero" (265:5451): avatar, name, email with its verification and
   plan, and the drifting logo marks on the right. */
export function ProfileHero({
  user,
  plan,
  apiMode,
  onUserChange,
}: {
  user: AuthUser
  plan: ProfilePlan
  apiMode: ApiMode
  onUserChange: (patch: Partial<Pick<AuthUser, 'name' | 'image'>>) => void
}) {
  const m = useMessages().account
  return (
    <section className="relative overflow-hidden rounded-card border border-border bg-card px-6 py-12 sm:px-10 sm:py-14">
      {/* a faint line of light along the top edge */}
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
      />
      <ProfileMarks />
      <div data-profile-rise="" className="relative flex items-center gap-5 motion-safe:opacity-0">
        <ProfileAvatar user={user} apiMode={apiMode} onUserChange={onUserChange} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="truncate text-[22px] font-semibold leading-tight text-foreground">
            {user.name || user.email}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-muted-foreground">
            <span className="truncate">{user.email}</span>
            <Badge variant={user.emailVerified ? 'success' : 'neutral'}>
              {user.emailVerified ? m.verified : m.unverified}
            </Badge>
            {plan ? (
              <Badge variant={plan === 'pro' ? 'accent' : 'neutral'}>{TIER_LABEL[plan]}</Badge>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

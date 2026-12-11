'use client'

import type { AuthUser } from '@marketplace/shared'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { Badge } from '../../ui/badge'
import { profileInitials, safeAvatarUrl } from './profile-initials'
import { ProfileMarks } from './profile-marks'

/* The plan shown next to the email; nothing while it is still loading. */
export type ProfilePlan = 'free' | 'pro' | null

/* Figma "Profile Hero" (265:5451): avatar, name, email with its verification and
   plan, and the drifting logo marks on the right. */
export function ProfileHero({ user, plan }: { user: AuthUser; plan: ProfilePlan }) {
  const m = useMessages().account
  const photo = safeAvatarUrl(user.image)
  return (
    <section className="relative overflow-hidden rounded-card border border-border bg-card px-6 py-12 sm:px-10 sm:py-14">
      {/* a faint line of light along the top edge */}
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
      />
      <ProfileMarks />
      <div data-profile-rise="" className="relative flex items-center gap-5 motion-safe:opacity-0">
        <span className="relative flex size-[76px] shrink-0 items-center justify-center">
          {/* a turning ring of light around the avatar */}
          <span
            data-profile-ring=""
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,var(--color-primary),transparent_35%,var(--color-violet-300),transparent_70%,var(--color-primary))] opacity-80"
          />
          <span className="absolute inset-[3px] rounded-full bg-card" aria-hidden="true" />
          <span className="relative flex size-16 items-center justify-center overflow-hidden rounded-full bg-linear-45 from-violet-600 to-violet-400 text-xl font-semibold text-primary-foreground">
            {photo ? (
              // biome-ignore lint/performance/noImgElement: a user photo from any https host; next/image would need every host allow-listed
              <img
                src={photo}
                alt=""
                className="size-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              profileInitials(user.name, user.email)
            )}
          </span>
        </span>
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

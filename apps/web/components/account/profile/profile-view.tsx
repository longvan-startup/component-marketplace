'use client'

import type { AuthUser } from '@marketplace/shared'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { Button, buttonClasses } from '@marketplace/web-kit/ui/button'
import { Card } from '@marketplace/web-kit/ui/card'
import { LoadingStatus, Skeleton } from '@marketplace/web-kit/ui/skeleton'
import Link from 'next/link'
import { useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { useMembership } from '../../membership/membership-provider'
import { MembershipCard } from '../membership/membership-card'
import { useAccountMotion } from '../use-account-motion'
import { ProfileHero, type ProfilePlan } from './profile-hero'
import { ProfileSettings } from './profile-settings'

/* The /account page: who is signed in, their plan, and their account settings.
   Needs the session and the membership providers above it. */
export function ProfileView({ apiMode }: { apiMode: ApiMode }) {
  const m = useMessages().account
  const { user, status, refreshSession, patchUser } = useNavSession()
  const { view } = useMembership()

  if (status === 'loading') {
    return (
      <div aria-busy="true" className="flex flex-col gap-6">
        <LoadingStatus label={m.profileChecking} />
        <Skeleton className="h-44 w-full rounded-card" />
        <Skeleton className="h-32 w-full rounded-card" />
      </div>
    )
  }
  if (status === 'unavailable') {
    return (
      <Card className="flex flex-col items-start gap-4 p-6">
        <p className="text-sm text-muted-foreground">{m.unavailable}</p>
        <Button variant="secondary" className="min-h-11" onClick={() => void refreshSession()}>
          {m.retry}
        </Button>
      </Card>
    )
  }
  if (!user) {
    return (
      <Card className="flex flex-col items-start gap-4 p-6">
        <p className="text-sm text-muted-foreground">{m.profileSignIn}</p>
        <Link href="/login" className={buttonClasses({ className: 'min-h-11' })}>
          {m.signIn}
        </Link>
      </Card>
    )
  }

  const plan: ProfilePlan = view.kind === 'ready' ? view.membership.plan : null
  return <ProfileContent user={user} plan={plan} apiMode={apiMode} onUserChange={patchUser} />
}

/* Mounted once the user is known, so the entrance runs on the real content: each
   part rises out of a soft blur in turn, and the ring around the avatar turns.
   Parts start hidden only when motion is allowed, so with reduced motion they
   are simply there. */
export function ProfileContent({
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
  const rootRef = useRef<HTMLDivElement>(null)

  useAccountMotion(rootRef)

  return (
    <div ref={rootRef} className="flex flex-col gap-8">
      <ProfileHero user={user} plan={plan} apiMode={apiMode} onUserChange={onUserChange} />
      <div data-profile-rise="" className="motion-safe:opacity-0">
        <MembershipCard />
      </div>
      <ProfileSettings user={user} apiMode={apiMode} onUserChange={onUserChange} />
    </div>
  )
}

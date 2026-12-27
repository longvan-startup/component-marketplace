'use client'

import type { SocialProvider } from '@marketplace/shared'
import { AuthRequestError, getAuthSource } from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { IconSocialGitHub } from '@marketplace/web-kit/ui/icons'
/**
 * Social sign-in row — two icon-only buttons (GitHub first, then Google) and
 * `Divider/Or`. Both buttons stay available so the API can report provider
 * configuration failures instead of silently locking the sign-in choices.
 * OAuth creates a Free user and does not grant Pro.
 */
import Image from 'next/image'
import { useState } from 'react'
import { socialCallbackUrl, socialErrorCallbackUrl } from '@/features/auth/safe-callback-url'
import { useMessages } from '@/i18n/client'
import { SocialButton } from './social-button'

type Words = ReturnType<typeof useMessages>['authForms']['social']

function socialErrorMessage(error: unknown, m: Words): string {
  if (error instanceof AuthRequestError && error.code === 'PROVIDER_NOT_FOUND') {
    return m.notConfiguredOnServer
  }
  return m.cannotOpen
}

export function SocialButtons({ failed = false }: { failed?: boolean }) {
  const m = useMessages().authForms.social
  const [pending, setPending] = useState<SocialProvider | null>(null)
  const [error, setError] = useState<string | null>(failed ? m.failed : null)

  async function start(provider: SocialProvider) {
    setPending(provider)
    setError(null)
    try {
      const { url } = await getAuthSource('live').signInSocial(
        provider,
        socialCallbackUrl(),
        socialErrorCallbackUrl(),
      )
      window.location.assign(url)
    } catch (caught) {
      setPending(null)
      setError(socialErrorMessage(caught, m))
    }
  }

  const labelFor = (provider: SocialProvider, name: string) =>
    pending === provider ? m.redirecting(name) : m.continueWith(name)
  return (
    <>
      {error && <AuthStatusBanner variant="error">{error}</AuthStatusBanner>}
      <div className="flex h-2.5 items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">{m.or}</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="flex justify-center gap-3">
        <SocialButton
          disabled={pending !== null}
          label={labelFor('google', m.google)}
          onClick={() => start('google')}
          icon={<Image src="/auth/google.svg" alt="" width={20} height={20} className="size-5" />}
        />
        <SocialButton
          disabled={pending !== null}
          label={labelFor('github', m.github)}
          onClick={() => start('github')}
          icon={<IconSocialGitHub className="size-5" />}
        />
      </div>
    </>
  )
}

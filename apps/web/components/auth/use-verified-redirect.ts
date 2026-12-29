'use client'

import { type ApiMode, getAuthSource } from '@marketplace/web-kit/session/auth-source'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { waitForEmailVerified } from '../../features/auth/email-verified'

/**
 * Takes a page that asked the user to check their inbox to the home page once
 * the link has been used in another tab. The link signs the browser in, so
 * coming back to this tab also checks for a session, in case the news was missed.
 */
export function useVerifiedRedirect(waiting: boolean, apiMode: ApiMode): void {
  const router = useRouter()

  useEffect(() => {
    if (!waiting) return
    const goHome = () => {
      router.replace('/')
      router.refresh()
    }
    const onVisible = async () => {
      if (document.hidden) return
      const session = await getAuthSource(apiMode)
        .getSession()
        .catch(() => null)
      if (session) goHome()
    }
    const stop = waitForEmailVerified(goHome)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [waiting, apiMode, router])
}

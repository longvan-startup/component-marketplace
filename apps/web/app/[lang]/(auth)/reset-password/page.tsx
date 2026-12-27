import { resolveApiMode } from '@marketplace/web-kit/session/auth-source'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthHeading } from '@/components/auth/auth-shell'
import { ResetPasswordForm } from '@/components/auth/forms/reset-password-form'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).auth.reset.title }
}

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string | string[]; error?: string | string[] }>
}

/**
 * Reset-password — Server Component reading `token`/`error` straight from
 * its own query string. Better Auth's GET `/reset-password/:token` callback
 * redirects here with one or the other (apps/api/AUTH.md) — this page never
 * calls an API to "start" anything, it just branches on what arrived.
 */
export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams
  const token = typeof params.token === 'string' ? params.token : undefined
  const hasError = params.error !== undefined
  const m = (await getMessages()).auth.reset

  return (
    <>
      <AuthHeading title={m.title} />
      {token && !hasError ? (
        <ResetPasswordForm token={token} apiMode={resolveApiMode()} />
      ) : (
        <div className="flex flex-col gap-4">
          <AuthStatusBanner variant="error">{m.expired}</AuthStatusBanner>
          <Link
            href="/forgot-password"
            className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-primary hover:text-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {m.requestNew}
          </Link>
        </div>
      )}
    </>
  )
}

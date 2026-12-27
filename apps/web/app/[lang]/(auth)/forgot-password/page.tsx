import { resolveApiMode } from '@marketplace/web-kit/session/auth-source'
import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthHeading } from '@/components/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/auth/forms/forgot-password-form'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).auth.forgot.title }
}

/* Forgot-password — Server Component shell around the client form island, inside
   the same split layout as /login and /register. `API_MODE` is a server-only env
   var (not inlined into the client bundle), so it's resolved here and passed down
   as a prop — see auth-source.ts. */
export default async function ForgotPasswordPage() {
  const m = (await getMessages()).auth.forgot
  return (
    <>
      <AuthHeading title={m.title} subtitle={m.subtitle} />
      <ForgotPasswordForm apiMode={resolveApiMode()} />
      <p className="text-center text-[13px] text-muted-foreground">
        <Link
          href="/login"
          className="rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {m.back}
        </Link>
      </p>
    </>
  )
}

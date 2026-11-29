import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthHeading } from '@/components/auth/auth-shell'
import { SignInForm } from '@/components/auth/forms/sign-in-form'
import { SocialButtons } from '@/components/auth/forms/social-buttons'
import { loadSocialProviders, resolveApiMode } from '@/features/auth/auth-source'
import { isSocialSignInError } from '@/features/auth/safe-callback-url'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).auth.login.title }
}

interface LoginPageProps {
  searchParams: Promise<{ oauth?: string | string[] }>
}

/* Đăng nhập — Figma 154:6049. Server Component shell; `API_MODE` is
   resolved here and passed to the client form (see auth-source.ts). */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const apiMode = resolveApiMode()
  const providers = await loadSocialProviders(apiMode)
  const m = (await getMessages()).auth.login
  return (
    <>
      <AuthHeading title={m.title} subtitle={m.subtitle} />
      <SignInForm apiMode={apiMode} />
      <SocialButtons providers={providers} failed={isSocialSignInError(params.oauth)} />
      <p className="text-center text-[13px] text-muted-foreground">
        {m.noAccount}{' '}
        <Link
          href="/register"
          className="rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {m.register}
        </Link>
      </p>
    </>
  )
}

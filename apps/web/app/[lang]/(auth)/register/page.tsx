import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthHeading } from '@/components/auth/auth-shell'
import { SignUpForm } from '@/components/auth/forms/sign-up-form'
import { SocialButtons } from '@/components/auth/forms/social-buttons'
import { loadSocialProviders, resolveApiMode } from '@/features/auth/auth-source'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).auth.register.metaTitle }
}

/* Đăng ký — Figma 154:5838. Same shell as /login, three-field form. */
export default async function RegisterPage() {
  const apiMode = resolveApiMode()
  const providers = await loadSocialProviders(apiMode)
  const m = (await getMessages()).auth.register
  return (
    <>
      <AuthHeading title={m.title} subtitle={m.subtitle} />
      <SignUpForm apiMode={apiMode} />
      <SocialButtons providers={providers} />
      <p className="text-center text-[13px] text-muted-foreground">
        {m.haveAccount}{' '}
        <Link
          href="/login"
          className="rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {m.login}
        </Link>
      </p>
    </>
  )
}

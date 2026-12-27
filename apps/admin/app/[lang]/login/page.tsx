import type { Metadata } from 'next'
import { CenteredPage } from '@/components/centered-page'
import { SignInForm } from '@/components/sign-in/sign-in-form'
import { resolveAdminApiMode } from '@/features/config/runtime-config'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).signIn.title }
}

export default async function LoginPage() {
  const m = (await getMessages()).signIn
  return (
    <CenteredPage>
      <header className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold">{m.title}</h1>
        <p className="text-[13px] text-muted-foreground">{m.subtitle}</p>
      </header>
      <SignInForm apiMode={resolveAdminApiMode()} />
    </CenteredPage>
  )
}

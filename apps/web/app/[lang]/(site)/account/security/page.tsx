import type { Metadata } from 'next'
import { SecuritySettings } from '@/components/auth/forms/security-settings'
import { resolveApiMode } from '@/features/auth/auth-source'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).account.metaTitle }
}

export default async function AccountSecurityPage() {
  const { account: m } = await getMessages()
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <header>
        <p className="text-sm font-medium text-primary">{m.eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{m.title}</h1>
        <p className="mt-2 max-w-72 text-sm text-muted-foreground">{m.subtitle}</p>
      </header>
      <SecuritySettings apiMode={resolveApiMode()} />
    </section>
  )
}

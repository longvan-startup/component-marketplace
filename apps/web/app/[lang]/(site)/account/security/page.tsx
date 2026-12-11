import type { Metadata } from 'next'
import { MembershipCard } from '@/components/account/membership/membership-card'
import { TokenSettings } from '@/components/account/tokens/token-settings'
import { SecuritySettings } from '@/components/auth/forms/security-settings'
import { MembershipProvider } from '@/components/membership/membership-provider'
import { resolveApiMode } from '@/features/auth/auth-source'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).account.metaTitle }
}

export default async function AccountSecurityPage() {
  const { account: m } = await getMessages()
  const apiMode = resolveApiMode()
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <header>
        <p className="text-sm font-medium text-primary">{m.eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{m.title}</h1>
      </header>
      <SecuritySettings apiMode={apiMode} />
      <MembershipProvider apiMode={apiMode}>
        <MembershipCard />
      </MembershipProvider>
      <TokenSettings apiMode={apiMode} />
    </section>
  )
}

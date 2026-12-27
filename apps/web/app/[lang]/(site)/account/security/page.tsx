import { resolveApiMode } from '@marketplace/web-kit/session/auth-source'
import type { Metadata } from 'next'
import { SecurityLayout } from '@/components/account/security/security-layout'
import { TokenSettings } from '@/components/account/tokens/token-settings'
import { SecuritySettings } from '@/components/auth/forms/security-settings'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).account.metaTitle }
}

export default function AccountSecurityPage() {
  const apiMode = resolveApiMode()
  return (
    <section className="mx-auto w-full max-w-4xl">
      <SecurityLayout>
        <SecuritySettings apiMode={apiMode} />
        <TokenSettings apiMode={apiMode} />
      </SecurityLayout>
    </section>
  )
}

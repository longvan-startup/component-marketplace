import type { Metadata } from 'next'
import { ProfileView } from '@/components/account/profile/profile-view'
import { MembershipProvider } from '@/components/membership/membership-provider'
import { resolveApiMode } from '@/features/auth/auth-source'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).account.profileMetaTitle }
}

/* Figma "Profile — Desktop (1440)" (264:5292): the hero, the plan and the
   account settings. Community activity is left out until it has an API. */
export default function AccountPage() {
  const apiMode = resolveApiMode()
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col">
      <MembershipProvider apiMode={apiMode}>
        <ProfileView apiMode={apiMode} />
      </MembershipProvider>
    </section>
  )
}

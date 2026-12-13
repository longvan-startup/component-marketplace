import type { Metadata } from 'next'
import { DocLinks, DocPage } from '@/components/docs/doc-page'
import { FaqList } from '@/components/docs/faq-list'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.faq.metaTitle, description: m.faq.metaDescription }
}

/* Answers follow docs/PRODUCT.md (membership, license, expiry). */
export default async function FaqPage() {
  const { faq: m } = await getMessages()

  return (
    <DocPage title={m.title} lead={m.lead}>
      <FaqList items={m.items} />
      <DocLinks
        links={[
          { href: '/guides', label: m.guidesLink },
          { href: '/pricing', label: m.pricingLink },
        ]}
      />
    </DocPage>
  )
}

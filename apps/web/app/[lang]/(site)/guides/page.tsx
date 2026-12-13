import type { Metadata } from 'next'
import { DocLinks, DocPage, DocSection } from '@/components/docs/doc-page'
import { FreeGuideCommand, ProGuideSteps } from '@/components/docs/guide-commands'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.guides.metaTitle, description: m.guides.metaDescription }
}

/* Install guide: the same shadcn commands the component popup shows. */
export default async function GuidesPage() {
  const { guides: m } = await getMessages()

  return (
    <DocPage title={m.title} lead={m.lead}>
      <DocSection index={1} title={m.needsTitle}>
        <ul className="flex list-disc flex-col gap-2 pl-5">
          {m.needs.map((need) => (
            <li key={need}>{need}</li>
          ))}
        </ul>
      </DocSection>
      <DocSection id="free" index={2} title={m.freeTitle}>
        <p>{m.freeBody}</p>
        <FreeGuideCommand />
      </DocSection>
      <DocSection id="pro" index={3} title={m.proTitle}>
        <ProGuideSteps />
      </DocSection>
      <DocSection id="update" index={4} title={m.updateTitle}>
        <p>{m.updateBody}</p>
      </DocSection>
      <DocLinks links={[{ href: '/faq', label: m.faqLink }]} />
    </DocPage>
  )
}

import type { Metadata } from 'next'
import { DOC_LINK_CLASS, DocPage, DocSection } from '@/components/docs/doc-page'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.legal.metaTitle, description: m.legal.metaDescription }
}

/* Terms, account data and licenses. The footer links to each anchor. */
export default async function LegalPage() {
  const { legal: m } = await getMessages()

  return (
    <DocPage title={m.title} updated={m.updated}>
      <nav aria-label={m.toc} className="-mt-4 flex flex-wrap gap-x-6">
        {m.sections.map((section) => (
          <a key={section.id} href={`#${section.id}`} className={DOC_LINK_CLASS}>
            {section.title}
          </a>
        ))}
      </nav>
      {m.sections.map((section, index) => (
        <DocSection key={section.id} id={section.id} index={index + 1} title={section.title}>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            {section.body.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {section.id === 'license'
            ? m.licenseTexts.map((text) => (
                <pre
                  key={text}
                  className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-card border border-border bg-muted p-4 font-mono text-xs leading-5 text-foreground"
                >
                  {text}
                </pre>
              ))
            : null}
        </DocSection>
      ))}
    </DocPage>
  )
}

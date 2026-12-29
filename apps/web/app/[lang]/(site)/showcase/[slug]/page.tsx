import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ShowcaseFullscreenShell } from '@/components/showcase/showcase-fullscreen-shell'
import { getCatalogSource } from '@/features/catalog/catalog-source'
import { GENERATED_REGISTRY_SLUGS } from '@/features/craft/generated/registry-index'
import { getMessages } from '@/i18n/server'

interface ShowcaseSlugPageProps {
  params: Promise<{ slug: string }>
}

const KNOWN_SLUGS = new Set<string>(GENERATED_REGISTRY_SLUGS)

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: ShowcaseSlugPageProps): Promise<Metadata> {
  const { slug } = await params
  const m = await getMessages()
  const copy = m.showcase.scenes[slug]
  if (!copy) return { title: m.showcase.metaTitle }
  return {
    title: `${copy.title} · ${m.showcase.metaTitle}`,
    description: copy.subtitle,
  }
}

export default async function ShowcaseSlugPage({ params }: ShowcaseSlugPageProps) {
  const { slug } = await params
  const item = await getCatalogSource().detail(slug)
  if (!item && !KNOWN_SLUGS.has(slug)) notFound()

  return (
    <ShowcaseFullscreenShell
      slug={slug}
      componentName={item?.name ?? slug}
      accessTier={item?.accessTier ?? 'free'}
    />
  )
}

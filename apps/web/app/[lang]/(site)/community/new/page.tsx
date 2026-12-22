import type { Metadata } from 'next'
import { NewThreadClient } from '@/components/community/forum/new-thread-client'
import { getCatalogSource } from '@/features/catalog/catalog-source'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return {
    title: `${m.community.composer.title} | Luva UI`,
    description: m.community.metaDescription,
  }
}

export default async function NewCommunityThreadPage({
  searchParams,
}: {
  searchParams: Promise<{ component?: string }>
}) {
  const params = await searchParams
  const catalog = await getCatalogSource()
    .list({ pageSize: 48 })
    .catch(() => ({ items: [] }))
  const options = catalog.items.map((item) => ({ slug: item.slug, name: item.name }))

  return (
    <NewThreadClient componentOptions={options} initialComponent={params.component?.trim() ?? ''} />
  )
}

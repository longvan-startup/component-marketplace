import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CatalogView } from '@/components/admin/catalog/catalog-view'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).admin.catalog.metaTitle }
}

export default function AdminComponentsPage() {
  return (
    <Suspense>
      <CatalogView />
    </Suspense>
  )
}

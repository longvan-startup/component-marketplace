import type { Metadata } from 'next'
import { OverviewView } from '@/components/admin/overview/overview-view'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).admin.shell.overview }
}

export default function AdminOverviewPage() {
  return <OverviewView />
}

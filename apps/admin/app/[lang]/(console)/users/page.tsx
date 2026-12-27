import type { Metadata } from 'next'
import { UsersView } from '@/components/users/users-view'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).users.metaTitle }
}

export default function AdminUsersPage() {
  return <UsersView />
}

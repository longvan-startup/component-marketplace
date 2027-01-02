import type { Metadata } from 'next'
import { UsersPage } from '@/components/users/users-page'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).users.metaTitle }
}

export default function AdminUsersPage() {
  return <UsersPage />
}

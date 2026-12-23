import type { Metadata } from 'next'
import { UsersView } from '@/components/admin/users/users-view'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).admin.users.metaTitle }
}

export default function AdminUsersPage() {
  return <UsersView />
}

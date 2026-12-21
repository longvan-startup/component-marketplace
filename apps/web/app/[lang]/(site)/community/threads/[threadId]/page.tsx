import type { Metadata } from 'next'
import { ThreadDetailClient } from '@/components/community/forum/thread-detail-client'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.community.metaTitle, description: m.community.metaDescription }
}

export default async function CommunityThreadPage({
  params,
}: {
  params: Promise<{ threadId: string }>
}) {
  const { threadId } = await params
  return <ThreadDetailClient threadId={threadId} />
}

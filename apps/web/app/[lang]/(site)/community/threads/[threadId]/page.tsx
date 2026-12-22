import type { Metadata } from 'next'
import { ThreadDetailClient } from '@/components/community/forum/thread-detail-client'
import { resolveApiMode } from '@/features/catalog/catalog-source'
import { fetchForumThreadDetail } from '@/features/community/community-api'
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
  const sourceMode = resolveApiMode()
  const detail =
    sourceMode === 'live'
      ? await fetchForumThreadDetail(threadId, { runtime: 'server' }).catch(() => undefined)
      : undefined

  return (
    <ThreadDetailClient
      threadId={threadId}
      sourceMode={sourceMode}
      initialThread={detail === undefined ? undefined : (detail?.thread ?? null)}
      initialReplies={detail?.replies}
    />
  )
}

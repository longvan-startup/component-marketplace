import type { Metadata } from 'next'
import { ThreadDetailClient } from '@/components/community/forum/thread-detail-client'
import { getCatalogSource, resolveApiMode } from '@/features/catalog/catalog-source'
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
  const [catalog, detail] = await Promise.all([
    getCatalogSource()
      .list({ pageSize: 48 })
      .catch(() => ({ items: [] })),
    sourceMode === 'live'
      ? fetchForumThreadDetail(threadId, { runtime: 'server' }).catch(() => undefined)
      : undefined,
  ])

  return (
    <ThreadDetailClient
      threadId={threadId}
      items={catalog.items}
      sourceMode={sourceMode}
      initialThread={detail === undefined ? undefined : (detail?.thread ?? null)}
      initialReplies={detail?.replies}
    />
  )
}

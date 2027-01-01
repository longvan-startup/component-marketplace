import type { Metadata } from 'next'
import { composeTopic } from '@/components/community/compose/topics'
import { CommunityHubClient } from '@/components/community/hub/community-hub-client'
import { getCatalogSource, resolveApiMode } from '@/features/catalog/catalog-source'
import { fetchChatChannels, fetchChatMessages } from '@/features/community/chat-api'
import { fetchForumThreads } from '@/features/community/community-api'
import { FORUM_CATEGORIES, type ForumCategorySlug } from '@/features/community/community-types'
import { FORUM_PAGE_SIZE } from '@/features/community/live/use-live-forum-feed'
import { getMessages } from '@/i18n/server'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.community.metaTitle, description: m.community.metaDescription }
}

const VALID_CATEGORIES = new Set<string>(FORUM_CATEGORIES.map((c) => c.slug))

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string
    channel?: string
    category?: string
    component?: string
    q?: string
    compose?: string
    topic?: string
    body?: string
  }>
}) {
  const params = await searchParams
  const sourceMode = resolveApiMode()
  const initialCategory: ForumCategorySlug | 'all' =
    params.category && VALID_CATEGORIES.has(params.category)
      ? (params.category as ForumCategorySlug)
      : 'all'
  const initialComponent = params.component?.trim() ?? ''
  const initialQuery = params.q?.trim() ?? ''
  const initialChannelSlug = params.channel?.trim() ?? ''
  const initialView: 'chat' | 'forum' =
    params.view === 'chat' || initialChannelSlug ? 'chat' : 'forum'

  const [catalogRes, initialChannels, initialThreadsRes] = await Promise.all([
    getCatalogSource()
      .list({ pageSize: 48 })
      .catch(() => ({ items: [] })),
    sourceMode === 'live'
      ? fetchChatChannels({ runtime: 'server' }).catch(() => undefined)
      : Promise.resolve(undefined),
    sourceMode === 'live'
      ? fetchForumThreads(
          {
            category: initialCategory,
            componentSlug: initialComponent || undefined,
            q: initialQuery || undefined,
            page: 1,
            pageSize: FORUM_PAGE_SIZE,
          },
          { runtime: 'server' },
        ).catch(() => undefined)
      : Promise.resolve(undefined),
  ])

  const matchedChannel =
    (initialChannelSlug
      ? initialChannels?.find((c) => c.slug === initialChannelSlug)
      : initialChannels?.[0]) ?? initialChannels?.[0]

  const initialMessages =
    sourceMode === 'live' && matchedChannel
      ? await fetchChatMessages(matchedChannel.id, {}, { runtime: 'server' })
          .then((res) => res.items)
          .catch(() => undefined)
      : undefined

  return (
    <section className="flex h-full min-h-0 w-full flex-1 flex-col">
      <CommunityHubClient
        sourceMode={sourceMode}
        catalogItems={catalogRes.items}
        initialView={initialView}
        initialChannels={initialChannels}
        initialMessages={initialMessages}
        initialChannelSlug={initialChannelSlug || undefined}
        initialThreads={initialThreadsRes?.items}
        initialTotal={initialThreadsRes?.total}
        initialCategory={initialCategory}
        initialComponent={initialComponent}
        initialQuery={initialQuery}
        initialCompose={
          params.compose
            ? {
                topic: composeTopic(params.topic),
                componentSlug: initialComponent,
                body: params.body?.trim(),
              }
            : undefined
        }
      />
    </section>
  )
}

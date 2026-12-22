import type { Metadata } from 'next'
import { CommunityHubClient } from '@/components/community/hub/community-hub-client'
import { getCatalogSource, resolveApiMode } from '@/features/catalog/catalog-source'
import { fetchChatChannels, fetchChatMessages } from '@/features/community/chat-api'
import { fetchForumThreads } from '@/features/community/community-api'
import { getMessages } from '@/i18n/server'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.communityChat.metaTitle, description: m.communityChat.metaDescription }
}

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ channel?: string }>
}) {
  const params = await searchParams
  const sourceMode = resolveApiMode()
  const initialChannelSlug = params.channel?.trim() ?? ''

  const [catalogRes, initialChannels, initialThreads] = await Promise.all([
    getCatalogSource()
      .list({ pageSize: 48 })
      .catch(() => ({ items: [] })),
    sourceMode === 'live'
      ? fetchChatChannels({ runtime: 'server' }).catch(() => undefined)
      : Promise.resolve(undefined),
    sourceMode === 'live'
      ? fetchForumThreads({ pageSize: 30 }, { runtime: 'server' })
          .then((res) => res.items)
          .catch(() => undefined)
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
        initialView="chat"
        initialChannels={initialChannels}
        initialMessages={initialMessages}
        initialChannelSlug={initialChannelSlug || undefined}
        initialThreads={initialThreads}
      />
    </section>
  )
}

import type { Metadata } from 'next'
import { ForumFeedClient } from '@/components/community/forum/forum-feed-client'
import { FORUM_CATEGORIES, type ForumCategorySlug } from '@/features/community/community-types'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.community.metaTitle, description: m.community.metaDescription }
}

const VALID_CATEGORIES = new Set<string>(FORUM_CATEGORIES.map((c) => c.slug))

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; component?: string; q?: string }>
}) {
  const params = await searchParams
  const initialCategory: ForumCategorySlug | 'all' =
    params.category && VALID_CATEGORIES.has(params.category)
      ? (params.category as ForumCategorySlug)
      : 'all'

  return (
    <ForumFeedClient
      initialCategory={initialCategory}
      initialComponent={params.component?.trim() ?? ''}
      initialQuery={params.q?.trim() ?? ''}
    />
  )
}

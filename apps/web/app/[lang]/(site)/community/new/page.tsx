import { redirect } from 'next/navigation'

/** Posts are written in a popup over /community. Links to the old page open it there. */
export default async function NewCommunityThreadPage({
  searchParams,
}: {
  searchParams: Promise<{ component?: string; category?: string; body?: string }>
}) {
  const { component, category, body } = await searchParams
  const params = new URLSearchParams({ compose: '1' })
  if (component) params.set('component', component)
  if (category) params.set('topic', category)
  if (body) params.set('body', body)
  redirect(`/community?${params}`)
}

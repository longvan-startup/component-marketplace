/** Fields, checks and sending of the new-thread form. */
import { useState } from 'react'

import { addDemoThread, demoAuthor } from '../../../data/community/demo-state'
import { createThread, parseTagInput } from '../../../data/community/forum/forum-api'
import type { ForumCategorySlug } from '../../../data/community/types'
import { ApiClientError } from '../../../data/http/api-client'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useCommunity } from '../state/community-context'

const MIN_TITLE = 8
const MIN_BODY = 20

export interface NewThreadStart {
  component?: string
  category?: ForumCategorySlug
  body?: string
}

export function useNewThread(start: NewThreadStart) {
  const { live, api, demo, changeDemo } = useCommunity()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const nav = useNav()
  const [fields, setFields] = useState({
    /* only the team posts announcements */
    category: start.category && start.category !== 'announcements' ? start.category : 'help',
    component: start.component ?? '',
    title: '',
    body: start.body ?? '',
    tags: '',
  } as const satisfies Record<string, string> as {
    category: ForumCategorySlug
    component: string
    title: string
    body: string
    tags: string
  })
  const [sending, setSending] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const change = (patch: Partial<typeof fields>) =>
    setFields((current) => ({ ...current, ...patch }))

  const submit = async () => {
    const title = fields.title.trim()
    const body = fields.body.trim()
    setAuthPrompt(false)
    if (title.length < MIN_TITLE) return setError(m.composer.errorTitle)
    if (body.length < MIN_BODY) return setError(m.composer.errorBody)
    setError(null)
    const input = {
      title,
      body,
      categorySlug: fields.category,
      componentSlug: fields.component || null,
      tags: parseTagInput(fields.tags),
    }
    if (!live) {
      const added = addDemoThread(demo, { ...input, author: demoAuthor(m.guestAuthor) })
      changeDemo(() => added.state)
      return nav.replace({ name: 'thread', id: added.thread.id })
    }
    setSending(true)
    try {
      const created = await createThread(input, api)
      nav.replace({ name: 'thread', id: created.id })
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.status === 401) setAuthPrompt(true)
      else setError(m.loadError)
      setSending(false)
    }
  }
  return { fields, change, sending, authPrompt, error, submit }
}

'use client'

/** State of the post being written: what is missing, sending it, and keeping it as a draft. */
import { FORUM_LIMITS } from '@marketplace/shared'
import { useEffect, useRef, useState } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import { createForumThreadLive, parseTagInput } from '../../../features/community/community-api'
import {
  addThread,
  loadCommunityState,
  saveCommunityState,
} from '../../../features/community/community-store'
import type { ThreadSummary } from '../../../features/community/community-types'
import {
  type CommunityProblem,
  communityProblem,
} from '../../../features/community/live/community-problem'
import {
  clearThreadDraft,
  readThreadDraft,
  saveThreadDraft,
} from '../../../features/community/live/thread-draft'
import { usePictures } from '../../../features/community/media/use-pictures'
import { type ComposeStart, type ComposeTopic, composeTopic } from './topics'

const MIN_TITLE = 8
const MIN_BODY = 20

export function useCompose({
  sourceMode,
  start,
  guestName,
  onPublished,
}: {
  sourceMode: ApiMode
  start: ComposeStart
  guestName: string
  onPublished: (thread: ThreadSummary) => void
}) {
  const [topic, setTopic] = useState<ComposeTopic>(start.topic ?? 'help')
  const [componentSlug, setComponentSlug] = useState(start.componentSlug ?? '')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState(start.body ?? '')
  const [tags, setTags] = useState<readonly string[]>([])
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<CommunityProblem | null>(null)
  const publishedRef = useRef(false)
  const pictures = usePictures(sourceMode)

  // Closing by accident or leaving to sign in must not lose the text.
  const startBody = start.body
  useEffect(() => {
    const draft = readThreadDraft()
    if (!draft || startBody) return
    setTopic(composeTopic(draft.category) ?? 'help')
    setComponentSlug(draft.componentSlug)
    setTitle(draft.title)
    setBody(draft.body)
    setTags(parseTagInput(draft.tagsRaw))
  }, [startBody])

  const titleMissing = Math.max(0, MIN_TITLE - title.trim().length)
  const bodyMissing = pictures.pictures.length > 0 ? 0 : Math.max(0, MIN_BODY - body.trim().length)

  const keepDraft = () => {
    if (publishedRef.current) return
    if (!title.trim() && !body.trim()) return clearThreadDraft()
    saveThreadDraft({ category: topic, componentSlug, title, body, tagsRaw: tags.join(',') })
  }

  const publish = async () => {
    if (sending || pictures.sending || titleMissing > 0 || bodyMissing > 0) return
    const post = {
      title: title.trim(),
      body: body.trim(),
      categorySlug: topic,
      componentSlug: componentSlug || null,
      tags: [...tags],
    }
    setProblem(null)
    setSending(true)
    try {
      let thread: ThreadSummary
      if (sourceMode === 'mock') {
        const added = addThread(loadCommunityState(), {
          ...post,
          attachments: pictures.attachments,
          author: { id: '10000000-0000-4000-8000-000000000099', name: guestName },
        })
        saveCommunityState(added.state)
        thread = added.thread
      } else
        thread = await createForumThreadLive({
          ...post,
          attachmentIds: pictures.attachments.map(({ id }) => id),
        })
      publishedRef.current = true
      clearThreadDraft()
      onPublished(thread)
    } catch (error) {
      setProblem(communityProblem(error))
      keepDraft()
    } finally {
      setSending(false)
    }
  }

  const addTag = (raw: string) => {
    const next = raw.trim().replace(/^#/, '').slice(0, FORUM_LIMITS.maxTagLength)
    if (!next || tags.includes(next) || tags.length >= FORUM_LIMITS.maxThreadTags) return
    setTags([...tags, next])
  }

  return {
    topic,
    setTopic,
    componentSlug,
    setComponentSlug,
    title,
    setTitle,
    body,
    setBody,
    tags,
    addTag,
    removeTag: (tag: string) => setTags(tags.filter((item) => item !== tag)),
    titleMissing,
    bodyMissing,
    sending,
    pictures,
    problem,
    keepDraft,
    publish,
  }
}

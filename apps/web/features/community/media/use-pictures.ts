'use client'

/** The pictures of something being written. Each one is sent as soon as it is picked, so
 *  publishing does not wait for them. */
import { COMMUNITY_MEDIA_LIMITS, type CommunityAttachment } from '@marketplace/shared'
import { useEffect, useRef, useState } from 'react'
import type { ApiMode } from '../../catalog/catalog-source'
import { uploadPictureLive } from '../community-api'
import { type CommunityProblem, communityProblem } from '../live/community-problem'
import { asDataUrl, preparePicture } from './picture-file'

const MAX = COMMUNITY_MEDIA_LIMITS.maxAttachments
/** Sample data keeps its pictures in the browser's storage, which holds about 5 MB. */
const SAMPLE_SIDE = 900

export type PictureProblem = CommunityProblem | 'unreadable' | 'tooMany' | 'unavailable'

export interface PendingPicture {
  key: string
  previewUrl: string
  /** Missing while the picture is still on its way. */
  attachment?: CommunityAttachment
}

async function send(file: Blob, mode: ApiMode): Promise<CommunityAttachment> {
  const picture = await preparePicture(file, mode === 'mock' ? SAMPLE_SIDE : undefined)
  if (mode === 'live') return uploadPictureLive(picture.blob)
  const { blob, width, height } = picture
  const url = await asDataUrl(blob)
  return { id: crypto.randomUUID(), url, kind: 'image', mimeType: blob.type, width, height }
}

function problemOf(error: unknown): PictureProblem {
  const problem = communityProblem(error)
  if (problem !== 'failed') return problem
  const status = (error as { status?: number }).status
  if (status === undefined || status === 415) return 'unreadable'
  return status === 503 ? 'unavailable' : 'failed'
}

export function usePictures(sourceMode: ApiMode) {
  const [pictures, setPictures] = useState<readonly PendingPicture[]>([])
  const [problem, setProblem] = useState<PictureProblem | null>(null)
  const latest = useRef(pictures)
  latest.current = pictures

  const drop = (keys: readonly string[]) => {
    const gone = latest.current.filter(({ key }) => keys.includes(key))
    for (const { previewUrl } of gone) URL.revokeObjectURL(previewUrl)
    latest.current = latest.current.filter(({ key }) => !keys.includes(key))
    setPictures(latest.current)
  }
  const dropRef = useRef(drop)
  useEffect(() => {
    return () => dropRef.current(latest.current.map(({ key }) => key))
  }, [])

  const add = (files: Iterable<File>) => {
    const images = [...files].filter(({ type }) => type.startsWith('image/'))
    if (images.length === 0) return
    const room = MAX - latest.current.length
    setProblem(images.length > room ? 'tooMany' : null)
    for (const file of images.slice(0, Math.max(0, room))) {
      const key = crypto.randomUUID()
      latest.current = [...latest.current, { key, previewUrl: URL.createObjectURL(file) }]
      setPictures(latest.current)
      send(file, sourceMode).then(
        (attachment) => {
          latest.current = latest.current.map((item) =>
            item.key === key ? { ...item, attachment } : item,
          )
          setPictures(latest.current)
        },
        (error: unknown) => {
          /* removed while it was on its way: nothing to tell */
          if (!latest.current.some((item) => item.key === key)) return
          setProblem(problemOf(error))
          drop([key])
        },
      )
    }
  }

  return {
    pictures,
    problem,
    full: pictures.length >= MAX,
    sending: pictures.some(({ attachment }) => !attachment),
    attachments: pictures.flatMap(({ attachment }) => attachment ?? []),
    add,
    remove: (key: string) => {
      setProblem(null)
      drop([key])
    },
    clear: () => drop(latest.current.map(({ key }) => key)),
  }
}

export type Pictures = ReturnType<typeof usePictures>

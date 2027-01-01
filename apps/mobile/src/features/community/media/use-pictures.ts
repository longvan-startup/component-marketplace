/** The pictures of something being written. Each one is sent as soon as it is picked, so
 *  posting does not wait for them. */
import { COMMUNITY_MEDIA_LIMITS, type CommunityAttachment } from '@marketplace/shared'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { type ImagePickerAsset, launchImageLibraryAsync } from 'expo-image-picker'
import { useRef, useState } from 'react'

import { communityProblem, type Problem } from '../../../data/community/forum/community-problem'
import {
  MAX_PICTURES,
  type ReadyPicture,
  shrunkSize,
  uploadPicture,
} from '../../../data/community/media'
import { ApiClientError } from '../../../data/http/api-client'
import { uuid } from '../../../data/uuid'
import { useCommunity } from '../state/community-context'

const QUALITIES = [0.86, 0.7, 0.5]

export type PictureProblem = Problem | 'unreadable' | 'unavailable'
class UnreadablePicture extends Error {}

export interface PendingPicture {
  key: string
  uri: string
  /** Missing while the picture is still on its way. */
  attachment?: CommunityAttachment
}

/** Draws the photo again at the size it is shown. That also drops what the camera wrote into
 *  it, such as the place it was taken. */
async function prepare(asset: ImagePickerAsset): Promise<ReadyPicture> {
  const decoded = await ImageManipulator.manipulate(asset.uri).renderAsync()
  const size = shrunkSize(decoded)
  const drawn = size
    ? await ImageManipulator.manipulate(decoded).resize(size).renderAsync()
    : decoded
  for (const compress of QUALITIES) {
    const saved = await drawn.saveAsync({ format: SaveFormat.WEBP, compress, base64: true })
    const bytes = Uint8Array.from(atob((saved.base64 ?? '').replace(/\s/g, '')), (char) =>
      char.charCodeAt(0),
    )
    if (bytes.length > 0 && bytes.length <= COMMUNITY_MEDIA_LIMITS.maxBytes) {
      const { uri, width, height } = saved
      return { uri, bytes, type: 'image/webp', width, height }
    }
  }
  throw new UnreadablePicture()
}

function problemOf(error: unknown): PictureProblem {
  if (!(error instanceof ApiClientError)) return 'unreadable'
  if (error.status === 415) return 'unreadable'
  return error.status === 503 ? 'unavailable' : communityProblem(error)
}

export function usePictures() {
  const { live, api } = useCommunity()
  const [pictures, setPictures] = useState<readonly PendingPicture[]>([])
  const [problem, setProblem] = useState<PictureProblem | null>(null)

  const send = async (asset: ImagePickerAsset): Promise<CommunityAttachment> => {
    const ready = await prepare(asset).catch(() => {
      throw new UnreadablePicture()
    })
    if (live) return uploadPicture(ready, api)
    const { uri, width, height, type } = ready
    return { id: uuid(), url: uri, kind: 'image', mimeType: type, width, height }
  }
  const remove = (key: string) =>
    setPictures((current) => current.filter((picture) => picture.key !== key))

  const room = MAX_PICTURES - pictures.length
  const picking = useRef(false)
  const pick = async () => {
    if (picking.current || room <= 0) return
    picking.current = true
    setProblem(null)
    const result = await launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: room,
      quality: 1,
    }).catch(() => {
      /* the gallery can hold an entry whose file is gone */
      setProblem('unreadable')
      return null
    })
    picking.current = false
    const assets = result?.assets?.slice(0, room) ?? []
    for (const asset of assets) {
      const key = uuid()
      setPictures((current) => [...current, { key, uri: asset.uri }])
      send(asset).then(
        (attachment) =>
          setPictures((current) =>
            current.map((picture) => (picture.key === key ? { ...picture, attachment } : picture)),
          ),
        (error: unknown) => {
          remove(key)
          setProblem(problemOf(error))
        },
      )
    }
  }

  return {
    pictures,
    problem,
    full: room <= 0,
    sending: pictures.some(({ attachment }) => !attachment),
    attachments: pictures.flatMap(({ attachment }) => attachment ?? []),
    pick: () => void pick(),
    remove: (key: string) => {
      setProblem(null)
      remove(key)
    },
    clear: () => setPictures([]),
  }
}
export type Pictures = ReturnType<typeof usePictures>

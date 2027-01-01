'use client'

/** The pictures of a post, a reply or a message. One keeps its shape, more share a square
 *  grid. A press opens them full screen. */
import type { CommunityAttachment } from '@marketplace/shared'
import { useCallback, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { PictureViewer } from './picture-viewer'

export function PictureGrid({
  attachments,
  className = '',
}: {
  attachments: readonly CommunityAttachment[] | undefined
  className?: string
}) {
  const m = useMessages().community.writing
  const [openAt, setOpenAt] = useState<number | null>(null)
  const close = useCallback(() => setOpenAt(null), [])
  const pictures = (attachments ?? []).filter(({ kind }) => kind === 'image')
  const [first] = pictures
  if (!first) return null
  const single = pictures.length === 1

  return (
    <div className={className}>
      <div className={single ? 'flex' : 'grid grid-cols-2 gap-1 overflow-hidden rounded-xl'}>
        {pictures.map(({ id, url, width, height }, index) => (
          <button
            key={id}
            type="button"
            data-picture={index}
            aria-label={m.picture(index + 1, pictures.length)}
            onClick={() => setOpenAt(index)}
            className={`cursor-zoom-in overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
              single
                ? 'max-w-full rounded-xl'
                : pictures.length === 3 && index === 0
                  ? 'row-span-2'
                  : 'aspect-square'
            }`}
          >
            {/* biome-ignore lint/performance/noImgElement: uploads are already shrunk, and come from the API host */}
            <img
              src={url}
              alt=""
              width={width}
              height={height}
              loading="lazy"
              className={
                single ? 'h-auto max-h-[460px] w-auto max-w-full' : 'size-full object-cover'
              }
            />
          </button>
        ))}
      </div>
      {openAt === null ? null : (
        <PictureViewer pictures={pictures} startAt={openAt} onClose={close} />
      )}
    </div>
  )
}

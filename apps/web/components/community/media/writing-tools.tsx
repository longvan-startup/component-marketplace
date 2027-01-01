'use client'

/** The two buttons every text box of Community has: pictures and emoji. */
import { type ClipboardEvent, type RefObject, useRef } from 'react'
import { PICTURE_ACCEPT } from '../../../features/community/media/picture-file'
import type { Pictures } from '../../../features/community/media/use-pictures'
import { useMessages } from '../../../i18n/client'
import { EmojiButton } from '../emoji/emoji-button'
import { PictureIcon } from '../hub/community-icons'
import { type TextField, typeInto } from './type-into'

export const TOOL_BUTTON =
  'grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default disabled:opacity-40'

/** Takes a copied picture, such as a screenshot. Copied text still goes in as text. */
export function pastePictures(event: ClipboardEvent, pictures: Pictures): void {
  const { files } = event.clipboardData
  if (files.length === 0 || event.clipboardData.getData('text/plain')) return
  event.preventDefault()
  pictures.add(files)
}

export function WritingTools({
  pictures,
  fieldRef,
}: {
  pictures: Pictures
  /** The box the emoji goes into, at its cursor. */
  fieldRef: RefObject<TextField | null>
}) {
  const m = useMessages().community.writing
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex shrink-0">
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        accept={PICTURE_ACCEPT}
        data-picture-input=""
        onChange={(event) => {
          pictures.add([...(event.target.files ?? [])])
          /* so the same file can be picked again after it was removed */
          event.target.value = ''
        }}
      />
      <button
        type="button"
        aria-label={m.addPicture}
        title={m.addPicture}
        disabled={pictures.full}
        onClick={() => inputRef.current?.click()}
        className={TOOL_BUTTON}
      >
        <PictureIcon />
      </button>
      <EmojiButton className={TOOL_BUTTON} onPick={(char) => typeInto(fieldRef.current, char)} />
    </div>
  )
}

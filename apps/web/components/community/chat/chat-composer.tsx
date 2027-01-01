'use client'

import type { CommunityAttachment } from '@marketplace/shared'
/** Message box under a chat channel. One message goes out at a time. */
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { type FormEvent, useRef, useState } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import { usePictures } from '../../../features/community/media/use-pictures'
import { useMessages } from '../../../i18n/client'
import { PicturePreviews } from '../media/picture-previews'
import { pastePictures, WritingTools } from '../media/writing-tools'

export function ChatComposer({
  name,
  sourceMode,
  onSend,
}: {
  name: string
  sourceMode: ApiMode
  onSend: (body: string, attachments: CommunityAttachment[]) => Promise<boolean>
}) {
  const m = useMessages().communityChat
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const fieldRef = useRef<HTMLInputElement>(null)
  const pictures = usePictures(sourceMode)
  const empty = draft.trim().length === 0 && pictures.attachments.length === 0

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending || pictures.sending || empty) return
    setSending(true)
    const sent = await onSend(draft, pictures.attachments)
    setSending(false)
    if (!sent) return
    setDraft((current) => (current === draft ? '' : current))
    pictures.clear()
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex flex-col gap-2 rounded-lg border border-border p-1.5 pl-3 focus-within:ring-2 focus-within:ring-ring"
    >
      <PicturePreviews pictures={pictures} />
      <div className="flex items-center gap-1">
        <input
          ref={fieldRef}
          onPaste={(e) => pastePictures(e, pictures)}
          type="text"
          maxLength={2000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={m.placeholder(name)}
          aria-label={m.placeholder(name)}
          className="h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <WritingTools pictures={pictures} fieldRef={fieldRef} />
        <button
          type="submit"
          data-chat-send=""
          disabled={sending || pictures.sending || empty}
          className={buttonClasses({ size: 'sm' })}
        >
          {m.send}
        </button>
      </div>
    </form>
  )
}

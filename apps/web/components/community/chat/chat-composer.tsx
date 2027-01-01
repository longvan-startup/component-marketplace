'use client'

/** Message box under a chat channel. One message goes out at a time. */
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { type FormEvent, useState } from 'react'
import { useMessages } from '../../../i18n/client'

export function ChatComposer({
  name,
  onSend,
}: {
  name: string
  onSend: (body: string) => Promise<boolean>
}) {
  const m = useMessages().communityChat
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending || draft.trim().length === 0) return
    setSending(true)
    const sent = await onSend(draft)
    setSending(false)
    if (sent) setDraft((current) => (current === draft ? '' : current))
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex items-center gap-2 rounded-lg border border-border p-1.5 pl-3 focus-within:ring-2 focus-within:ring-ring"
    >
      <input
        type="text"
        maxLength={2000}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={m.placeholder(name)}
        aria-label={m.placeholder(name)}
        className="h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <button
        type="submit"
        data-chat-send=""
        disabled={sending || draft.trim().length === 0}
        className={buttonClasses({ size: 'sm' })}
      >
        {m.send}
      </button>
    </form>
  )
}

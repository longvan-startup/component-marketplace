'use client'

/** Message box docked under a chat channel. One message goes out at a time. */
import { type FormEvent, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { SendIcon } from '../hub/community-icons'

export function ChatComposer({
  label,
  onSend,
}: {
  label: string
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
      className="shrink-0 border-t border-border/80 bg-card/65 p-3.5 shadow-[0_-10px_24px_-20px_rgba(0,0,0,0.4)] sm:px-5"
    >
      <div className="flex items-center gap-2 rounded-2xl border border-border/85 bg-background px-3.5 py-1.5 shadow-xs transition-colors focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/35">
        <input
          type="text"
          maxLength={2000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={m.placeholder(label)}
          aria-label={m.placeholder(label)}
          className="h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          type="submit"
          data-chat-send=""
          disabled={sending || draft.trim().length === 0}
          aria-label={m.send}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <SendIcon size={14} />
          <span className="hidden sm:inline">{m.send}</span>
        </button>
      </div>
    </form>
  )
}

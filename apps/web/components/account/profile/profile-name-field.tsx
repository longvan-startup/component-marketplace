'use client'

import { tweenTo } from '@marketplace/web-kit/lib/gsap'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { Button } from '@marketplace/web-kit/ui/button'
import { Field } from '@marketplace/web-kit/ui/field'
import { Input } from '@marketplace/web-kit/ui/input'
import { type FormEvent, useId, useMemo, useRef, useState } from 'react'
import { getProfileSource } from '../../../features/auth/profile-source'
import { useMessages } from '../../../i18n/client'
import { IconCheck } from '../avatar/avatar-icons'

/** Longest name the API takes (`updateUserRequestSchema`). */
export const NAME_MAX = 100

export type NameProblem = 'empty' | 'too-long'

/** Why a typed name cannot be saved, or null when it can. */
export function nameProblem(name: string): NameProblem | null {
  const trimmed = name.trim()
  if (!trimmed) return 'empty'
  if (trimmed.length > NAME_MAX) return 'too-long'
  return null
}

/* The editable name. The save button only appears once the name has changed;
   Enter saves and Escape puts the saved name back. A saved name shows at once
   in the hero and the account menu, and a check pops in beside the field. */
export function ProfileNameField({
  name,
  apiMode,
  onSaved,
}: {
  name: string
  apiMode: ApiMode
  onSaved: (patch: { name: string }) => void
}) {
  const m = useMessages().account
  const id = useId()
  const errorId = useId()
  const source = useMemo(() => getProfileSource(apiMode), [apiMode])
  const doneRef = useRef<HTMLParagraphElement>(null)
  const [draft, setDraft] = useState(name)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const dirty = draft.trim() !== name.trim()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!dirty || busy) return
    const issue = nameProblem(draft)
    if (issue) return setProblem(issue === 'empty' ? m.nameEmpty : m.nameTooLong)
    setBusy(true)
    setProblem(null)
    try {
      await source.updateName(draft)
      const next = draft.trim()
      onSaved({ name: next })
      setDraft(next)
      setSaved(true)
      requestAnimationFrame(() => {
        if (doneRef.current) {
          tweenTo(doneRef.current, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(3)' })
        }
      })
    } catch {
      setProblem(m.nameFailed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <Field label={m.nameLabel} htmlFor={id}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={id}
            value={draft}
            maxLength={NAME_MAX + 20}
            autoComplete="name"
            aria-invalid={problem ? true : undefined}
            aria-describedby={problem ? errorId : undefined}
            onChange={(event) => {
              setDraft(event.target.value)
              setProblem(null)
              setSaved(false)
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || !dirty) return
              event.preventDefault()
              setDraft(name)
              setProblem(null)
            }}
            className="flex-1"
          />
          {dirty ? (
            <Button
              type="submit"
              loading={busy}
              className="min-h-11 transition-[opacity,translate] duration-300 motion-safe:starting:translate-x-2 motion-safe:starting:opacity-0"
            >
              {m.nameSave}
            </Button>
          ) : null}
        </div>
      </Field>
      {problem ? (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {problem}
        </p>
      ) : null}
      {saved && !dirty ? (
        <p
          ref={doneRef}
          role="status"
          className="flex origin-left items-center gap-1.5 text-sm text-accent motion-safe:scale-75 motion-safe:opacity-0"
        >
          <IconCheck className="size-4" />
          {m.nameSaved}
        </p>
      ) : null}
    </form>
  )
}

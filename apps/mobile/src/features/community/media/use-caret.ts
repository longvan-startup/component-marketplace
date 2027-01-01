/** Remembers where the cursor of a text box is, so an emoji goes in there. */
import { useRef } from 'react'
import type { TextInputSelectionChangeEvent } from 'react-native'

export function insertAt(
  value: string,
  text: string,
  caret: { start: number; end: number } | null,
  maxLength: number,
): { value: string; at: number } | null {
  const start = Math.min(caret?.start ?? value.length, value.length)
  const end = Math.min(caret?.end ?? start, value.length)
  const next = value.slice(0, start) + text + value.slice(end)
  return next.length > maxLength ? null : { value: next, at: start + text.length }
}

export function useCaret(value: string, onChange: (value: string) => void, maxLength: number) {
  const caret = useRef<{ start: number; end: number } | null>(null)
  return {
    onSelectionChange: (event: TextInputSelectionChangeEvent) => {
      caret.current = event.nativeEvent.selection
    },
    insert: (text: string) => {
      const next = insertAt(value, text, caret.current, maxLength)
      if (!next) return
      caret.current = { start: next.at, end: next.at }
      onChange(next.value)
    },
  }
}

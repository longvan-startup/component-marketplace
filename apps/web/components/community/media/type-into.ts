/** Types text at the cursor of a box that React controls, as if it came from the keyboard. */
export type TextField = HTMLInputElement | HTMLTextAreaElement

export function typeInto(field: TextField | null, text: string): void {
  if (!field) return
  const start = field.selectionStart ?? field.value.length
  const end = field.selectionEnd ?? start
  const next = field.value.slice(0, start) + text + field.value.slice(end)
  if (field.maxLength >= 0 && next.length > field.maxLength) return
  field.setRangeText(text, start, end, 'end')
  /* React compares with the last value it saw, so the event reaches onChange */
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

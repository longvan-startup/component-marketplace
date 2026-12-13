/** Copies text to the clipboard. Uses the Clipboard API, and falls back to a
 * hidden textarea where permission is missing (http, older browsers).
 * @returns true when the text reached the clipboard. */
export async function copyText(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      // Fall back when clipboard permission is unavailable.
    }
  }
  const textarea = document.createElement('textarea')
  const activeElement = document.activeElement as HTMLElement | null
  textarea.value = value
  textarea.setAttribute('readonly', '')
  textarea.setAttribute('aria-hidden', 'true')
  textarea.style.position = 'fixed'
  textarea.style.left = '-9999px'
  try {
    document.body.append(textarea)
    textarea.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    textarea.remove()
    activeElement?.focus({ preventScroll: true })
  }
}

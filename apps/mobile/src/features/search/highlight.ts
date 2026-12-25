/** Splits a name around the match, preferring one at the start of a word. */
export function splitMatch(text: string, query: string): [string, string, string] | null {
  const needle = query.trim().toLowerCase()
  if (!needle) return null
  const lower = text.toLowerCase()
  let at = -1
  for (let i = 0; i <= lower.length - needle.length; i += 1) {
    const boundary = i === 0 || !/[a-z0-9]/.test(lower[i - 1] ?? '')
    if (boundary && lower.startsWith(needle, i)) {
      at = i
      break
    }
  }
  if (at === -1) at = lower.indexOf(needle)
  if (at === -1) return null
  const end = at + needle.length
  return [text.slice(0, at), text.slice(at, end), text.slice(end)]
}

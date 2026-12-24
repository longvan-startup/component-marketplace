/** Initials: first letters of the first and last word, or of the email. */
export function profileInitials(name: string, email: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]
  const last = words.length > 1 ? words.at(-1) : undefined
  const letters = first ? `${first[0]}${last ? last[0] : ''}` : (email.trim()[0] ?? '?')
  return letters.toLocaleUpperCase()
}

/** Only an https address is shown as a photo, the rule the API applies too. */
export function safeAvatarUrl(image: string | null | undefined): string | null {
  if (!image) return null
  try {
    return new URL(image).protocol === 'https:' ? image : null
  } catch {
    return null
  }
}

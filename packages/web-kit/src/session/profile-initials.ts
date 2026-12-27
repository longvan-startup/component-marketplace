/* The letters on the avatar when the user has no photo: the first letter of the
   first and the last word of the name ("Văn Đào" gives "VĐ"), or the first
   letter of the email when there is no name. */
export function profileInitials(name: string, email: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]
  const last = words.length > 1 ? words[words.length - 1] : undefined
  const letters = first ? `${first[0]}${last ? last[0] : ''}` : (email.trim()[0] ?? '?')
  return letters.toLocaleUpperCase()
}

/* Only an https address is shown as a photo, the same rule the API applies when
   it saves one. */
export function safeAvatarUrl(image: string | null | undefined): string | null {
  if (!image) return null
  try {
    return new URL(image).protocol === 'https:' ? image : null
  } catch {
    return null
  }
}

/** Longest name the API takes (`updateUserRequestSchema`). */
export const NAME_MAX = 100

/** Why a typed name cannot be saved, or null when it can. */
export function nameProblem(name: string): 'empty' | 'too-long' | null {
  const length = name.trim().length
  if (length === 0) return 'empty'
  return length > NAME_MAX ? 'too-long' : null
}

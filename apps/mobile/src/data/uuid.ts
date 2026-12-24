/** Random v4 id for messages and local rows. Not for secrets. */
export function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (slot) => {
    const digit = Math.floor(Math.random() * 16)
    return (slot === 'x' ? digit : (digit % 4) + 8).toString(16)
  })
}

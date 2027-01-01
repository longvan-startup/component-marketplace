/** Group names as people read them. The slug is only the fallback: `vinyl-sleeve` gives "Vinyl Sleeve". */
export function groupName(
  slug: string,
  items: readonly { slug: string; name: string }[] = [],
): string {
  const known = items.find((item) => item.slug === slug)?.name
  if (known) return known
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => `${word[0]?.toUpperCase() ?? ''}${word.slice(1)}`)
    .join(' ')
}

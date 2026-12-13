/* The `?open=<slug>` deep link on /components. Pure, so the server page can
   use it to open a popup on arrival. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** The `open` query value, kept only when it names a component in the catalog.
 * Anything else (a list, a typo, a removed component) opens nothing. */
export function parseOpenSlug(
  raw: string | string[] | undefined,
  items: readonly { slug: string }[],
): string | undefined {
  if (typeof raw !== 'string' || !SLUG_PATTERN.test(raw)) return undefined
  return items.some((item) => item.slug === raw) ? raw : undefined
}

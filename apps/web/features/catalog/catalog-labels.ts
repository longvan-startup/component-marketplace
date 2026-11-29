/**
 * The one place for catalog category order, plan names and badge variants.
 * Category and status wording is in i18n/messages/catalog.ts, per language.
 */
import type { CatalogCategory } from '@marketplace/shared'

/** Categories in display order, for filters and category tiles. */
export const CATEGORIES_IN_ORDER: readonly CatalogCategory[] = [
  'animation',
  'react-component',
  'tool',
]

/** Plan names are the same in every language. */
export const TIER_LABEL = { free: 'Free', pro: 'Pro' } as const

/** Category is a classification, not a status, so every category badge is neutral. */
export const CATEGORY_VARIANT = 'neutral' as const

/** Pro is the premium tier and gets the accent tone; Free gets success. */
export function tierVariant(tier: 'free' | 'pro'): 'accent' | 'success' {
  return tier === 'pro' ? 'accent' : 'success'
}

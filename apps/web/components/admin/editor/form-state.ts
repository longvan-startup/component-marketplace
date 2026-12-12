import {
  type CatalogCategory,
  type CreateComponentRequest,
  createComponentRequestSchema,
  type UpdateComponentRequest,
} from '@marketplace/shared'
import type { AdminItem, ComponentDetails } from '../../../features/admin/admin-source'

export const CURRENCIES = ['USD', 'VND'] as const
export type Currency = (typeof CURRENCIES)[number]
/** How many minor units one major unit has; the dong has none. */
const MINOR_UNITS: Record<Currency, number> = { USD: 100, VND: 1 }

export type FormValues = {
  name: string
  description: string
  category: CatalogCategory
  tags: string[]
  version: string
  tier: 'free' | 'pro'
  paid: boolean
  amount: string
  currency: Currency
}

export type FieldError = 'name' | 'description' | 'version' | 'price' | 'tags'

export function emptyValues(): FormValues {
  return {
    name: '',
    description: '',
    category: 'animation',
    tags: [],
    version: '0.1.0',
    tier: 'free',
    paid: false,
    amount: '',
    currency: 'USD',
  }
}

/** The form for an existing component. `details` is null when they could not load. */
export function valuesFrom(item: AdminItem, details: ComponentDetails | null): FormValues {
  const price = details?.price ?? null
  const currency = (CURRENCIES as readonly string[]).includes(price?.currency ?? '')
    ? (price?.currency as Currency)
    : 'USD'
  const paid = Boolean(price && price.amountMinor > 0 && details?.requiresPaymentForUpdate)
  return {
    name: item.name,
    description: details?.description ?? '',
    category: item.category,
    tags: details?.tags ?? [],
    version: item.latestVersion,
    tier: item.accessTier,
    paid,
    amount: paid && price ? String(price.amountMinor / MINOR_UNITS[currency]) : '',
    currency,
  }
}

function price(values: FormValues) {
  if (!values.paid) return null
  const amountMinor = Math.round(Number(values.amount) * MINOR_UNITS[values.currency])
  return { amountMinor, currency: values.currency }
}

/** Fields that need fixing. Without loaded details an empty description is kept as is. */
export function validate(values: FormValues, detailsKnown: boolean): Set<FieldError> {
  const errors = new Set<FieldError>()
  const name = values.name.trim()
  if (!name || name.length > 120) errors.add('name')
  const description = values.description.trim()
  if (description.length > 5000 || (!description && detailsKnown)) errors.add('description')
  if (!/^\d+\.\d+\.\d+$/.test(values.version.trim())) errors.add('version')
  if (values.paid && !(Number(values.amount) > 0)) errors.add('price')
  if (values.tags.length > 12 || values.tags.some((tag) => tag.length > 40)) errors.add('tags')
  return errors
}

export function toCreateRequest(values: FormValues): CreateComponentRequest {
  return createComponentRequestSchema.parse({
    name: values.name,
    description: values.description,
    category: values.category,
    tags: values.tags,
    latestVersion: values.version.trim(),
    price: price(values),
    requiresPaymentForUpdate: values.paid,
    accessTier: values.tier,
  })
}

/** Only what changed. Description and tags are left out when they never loaded
    and were left empty, so a draft's saved ones are kept. */
export function toUpdateRequest(
  values: FormValues,
  initial: FormValues,
  detailsKnown: boolean,
): UpdateComponentRequest {
  const patch: UpdateComponentRequest = {}
  if (values.name.trim() !== initial.name) patch.name = values.name.trim()
  if (values.category !== initial.category) patch.category = values.category
  if (values.version.trim() !== initial.version) patch.latestVersion = values.version.trim()
  if (values.tier !== initial.tier) patch.accessTier = values.tier
  const description = values.description.trim()
  if (description !== initial.description && (detailsKnown || description)) {
    patch.description = description
  }
  const tagsChanged = values.tags.join('\n') !== initial.tags.join('\n')
  if (tagsChanged && (detailsKnown || values.tags.length)) patch.tags = values.tags
  const priceChanged =
    values.paid !== initial.paid ||
    (values.paid && (values.amount !== initial.amount || values.currency !== initial.currency))
  if (priceChanged) {
    patch.price = price(values)
    patch.requiresPaymentForUpdate = values.paid
  }
  return patch
}

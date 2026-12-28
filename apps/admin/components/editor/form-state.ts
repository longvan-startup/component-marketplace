import {
  type CatalogCategory,
  createComponentRequestSchema,
  type UpdateComponentRequest,
} from '@marketplace/shared'
import type {
  AdminItem,
  ComponentDetails,
  CreateComponentInput,
} from '../../features/admin/admin-source'

export type FormValues = {
  name: string
  description: string
  category: CatalogCategory
  tags: string[]
  version: string
  tier: 'free' | 'pro'
  deprecated: boolean
  deprecationMessage: string
}

export type FieldError = 'name' | 'description' | 'version' | 'tags'

export function emptyValues(): FormValues {
  return {
    name: '',
    description: '',
    category: 'animation',
    tags: [],
    version: '0.1.0',
    tier: 'free',
    deprecated: false,
    deprecationMessage: '',
  }
}

/** The form for an existing component. `details` is null when they could not load. */
export function valuesFrom(item: AdminItem, details: ComponentDetails | null): FormValues {
  return {
    name: item.name,
    description: details?.description ?? '',
    category: item.category,
    tags: details?.tags ?? [],
    version: item.latestVersion,
    tier: item.accessTier,
    deprecated: item.isDeprecated ?? false,
    deprecationMessage: details?.deprecationMessage ?? '',
  }
}

/** Fields that need fixing. Without loaded details an empty description is kept as is. */
export function validate(values: FormValues, detailsKnown: boolean): Set<FieldError> {
  const errors = new Set<FieldError>()
  const name = values.name.trim()
  if (!name || name.length > 120) errors.add('name')
  const description = values.description.trim()
  if (description.length > 5000 || (!description && detailsKnown)) errors.add('description')
  if (!/^\d+\.\d+\.\d+$/.test(values.version.trim())) errors.add('version')
  if (values.tags.length > 12 || values.tags.some((tag) => tag.length > 40)) errors.add('tags')
  return errors
}

/** Validates create payload via shared schema and omits legacy version-price fields. */
export function toCreateRequest(values: FormValues): CreateComponentInput {
  const {
    price: _price,
    requiresPaymentForUpdate: _reqPay,
    ...body
  } = createComponentRequestSchema.parse({
    name: values.name,
    description: values.description,
    category: values.category,
    tags: values.tags,
    latestVersion: values.version.trim(),
    accessTier: values.tier,
  })
  return body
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
  if (values.deprecated !== initial.deprecated) patch.isDeprecated = values.deprecated
  // The API clears the message itself when deprecation is turned off, and rejects ''.
  const message = values.deprecationMessage.trim() || null
  const messageChanged = message !== (initial.deprecationMessage.trim() || null)
  if (values.deprecated && messageChanged && (detailsKnown || message)) {
    patch.deprecationMessage = message
  }
  return patch
}

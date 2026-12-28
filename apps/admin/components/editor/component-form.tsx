'use client'

import { TIER_LABEL } from '@marketplace/web-kit/catalog/labels'
import { Field } from '@marketplace/web-kit/ui/field'
import { INPUT_CLASSES, Input } from '@marketplace/web-kit/ui/input'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useId } from 'react'
import { CATEGORY_ORDER } from '../../features/admin/admin-stats'
import { useMessages } from '../../i18n/client'
import { Segmented } from '../segmented'
import { DeprecationFields } from './deprecation-fields'
import type { FieldError, FormValues } from './form-state'
import { TagInput } from './tag-input'

/* Structured inspector fields for creating or editing a component. Validation
   messages appear only after the user submits. */
export function ComponentForm({
  values,
  onChange,
  errors,
  editing,
}: {
  values: FormValues
  onChange: (patch: Partial<FormValues>) => void
  errors: Set<FieldError>
  /** Deprecation applies to a saved component only; the create request has no such field. */
  editing: boolean
}) {
  const m = useMessages()
  const t = m.catalog
  const id = useId()
  const at = (field: string) => `${id}-${field}`
  const error = (field: FieldError, text: string) => (errors.has(field) ? text : undefined)

  return (
    <div className="flex flex-col gap-5">
      <Field label={t.fieldName} htmlFor={at('name')} error={error('name', t.errName)}>
        <Input
          id={at('name')}
          value={values.name}
          maxLength={140}
          aria-invalid={errors.has('name') || undefined}
          onChange={(event) => onChange({ name: event.target.value })}
          className="rounded-md! text-sm"
        />
      </Field>
      <Field
        label={t.fieldDescription}
        htmlFor={at('description')}
        error={error('description', t.errDescription)}
      >
        <textarea
          id={at('description')}
          value={values.description}
          rows={4}
          aria-invalid={errors.has('description') || undefined}
          onChange={(event) => onChange({ description: event.target.value })}
          className={`${INPUT_CLASSES} h-auto resize-y rounded-md! py-2.5 text-sm`}
        />
      </Field>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">{t.fieldCategory}</span>
        <Segmented
          label={t.fieldCategory}
          size="sm"
          value={values.category}
          onChange={(category) => onChange({ category })}
          options={CATEGORY_ORDER.map((category) => ({
            value: category,
            label: m.categories[category],
          }))}
        />
      </div>
      <Field
        label={t.fieldTags}
        htmlFor={at('tags')}
        hint={t.tagsHint}
        error={error('tags', t.errTags)}
      >
        <TagInput
          id={at('tags')}
          tags={values.tags}
          invalid={errors.has('tags')}
          onChange={(tags) => onChange({ tags })}
        />
      </Field>
      <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
        <Field
          label={t.fieldVersion}
          htmlFor={at('version')}
          hint={t.versionHint}
          error={error('version', t.errVersion)}
        >
          <Input
            id={at('version')}
            value={values.version}
            inputMode="decimal"
            aria-invalid={errors.has('version') || undefined}
            onChange={(event) => onChange({ version: event.target.value })}
            className="rounded-md! font-mono text-sm"
          />
        </Field>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">{t.fieldTier}</span>
          <Segmented
            label={t.fieldTier}
            size="sm"
            value={values.tier}
            onChange={(tier) => onChange({ tier })}
            options={[
              { value: 'free', label: TIER_LABEL.free },
              { value: 'pro', label: TIER_LABEL.pro },
            ]}
          />
        </div>
      </div>
      {editing ? <DeprecationFields values={values} onChange={onChange} /> : null}
    </div>
  )
}

/** Placeholder rows while an edit loads description and tags. */
export function FormSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <span className="sr-only">{label}</span>
      {['a', 'b', 'c', 'd'].map((key) => (
        <Skeleton key={key} className="h-16 w-full rounded-md" />
      ))}
    </div>
  )
}

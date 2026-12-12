'use client'

import { useId } from 'react'
import { CATEGORY_ORDER } from '../../../features/admin/admin-stats'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { Field } from '../../ui/field'
import { INPUT_CLASSES, Input } from '../../ui/input'
import { Skeleton } from '../../ui/skeleton'
import { Segmented } from '../segmented'
import { CURRENCIES, type Currency, type FieldError, type FormValues } from './form-state'
import { TagInput } from './tag-input'

/* The fields of the create and edit drawer. Category, tier and price are
   liquid segmented controls; a paid price opens the amount and currency
   row. Errors show only after a save was tried. */
export function ComponentForm({
  values,
  onChange,
  errors,
  showDraftNote,
}: {
  values: FormValues
  onChange: (patch: Partial<FormValues>) => void
  errors: Set<FieldError>
  showDraftNote: boolean
}) {
  const m = useMessages()
  const t = m.admin.catalog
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
          className={`${INPUT_CLASSES} h-auto resize-y py-2.5 text-sm`}
        />
      </Field>
      {showDraftNote ? (
        <p className="-mt-3 rounded-[10px] bg-muted/70 px-3 py-2 text-xs text-muted-foreground">
          {t.draftNote}
        </p>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">{t.fieldCategory}</span>
        <Segmented
          label={t.fieldCategory}
          size="sm"
          value={values.category}
          onChange={(category) => onChange({ category })}
          options={CATEGORY_ORDER.map((category) => ({
            value: category,
            label: m.catalog.categories[category],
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
      <div className="grid gap-5 sm:grid-cols-2">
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
            className="font-mono"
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
      <div className="flex flex-col gap-3 rounded-[16px] border border-border/70 bg-muted/40 p-4">
        <span className="text-sm font-medium text-foreground">{t.fieldPrice}</span>
        <Segmented
          label={t.fieldPrice}
          size="sm"
          value={values.paid ? 'paid' : 'free'}
          onChange={(choice) => onChange({ paid: choice === 'paid' })}
          options={[
            { value: 'free', label: t.priceFree },
            { value: 'paid', label: t.pricePaid },
          ]}
        />
        {values.paid ? (
          <div className="grid grid-cols-[1fr_auto] gap-3 transition-[opacity,translate] duration-300 motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0">
            <Field label={t.amount} htmlFor={at('amount')} error={error('price', t.errPrice)}>
              <Input
                id={at('amount')}
                value={values.amount}
                inputMode="decimal"
                aria-invalid={errors.has('price') || undefined}
                onChange={(event) => onChange({ amount: event.target.value })}
              />
            </Field>
            <Field label={t.currency} htmlFor={at('currency')}>
              <select
                id={at('currency')}
                value={values.currency}
                onChange={(event) => onChange({ currency: event.target.value as Currency })}
                className={`${INPUT_CLASSES} w-28 text-sm`}
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        ) : null}
      </div>
    </div>
  )
}

/** Placeholder rows while an edit loads the description, tags and price. */
export function FormSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <span className="sr-only">{label}</span>
      {['a', 'b', 'c', 'd'].map((key) => (
        <Skeleton key={key} className="h-16 w-full rounded-[12px]" />
      ))}
    </div>
  )
}

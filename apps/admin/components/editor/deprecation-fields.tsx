import { Checkbox } from '@marketplace/web-kit/ui/checkbox'
import { Field } from '@marketplace/web-kit/ui/field'
import { INPUT_CLASSES } from '@marketplace/web-kit/ui/input'
import { useId } from 'react'
import { useMessages } from '../../i18n/client'
import type { FormValues } from './form-state'

/* Marks an existing component as deprecated, with an optional note for readers. */
export function DeprecationFields({
  values,
  onChange,
}: {
  values: FormValues
  onChange: (patch: Partial<FormValues>) => void
}) {
  const t = useMessages().catalog
  const id = useId()

  return (
    <div className="flex flex-col gap-3 border-t border-border pt-5">
      <Checkbox
        label={t.fieldDeprecated}
        checked={values.deprecated}
        onChange={(event) => onChange({ deprecated: event.target.checked })}
      />
      <Field label={t.fieldDeprecationMessage} htmlFor={id} hint={t.deprecationHint}>
        <textarea
          id={id}
          value={values.deprecationMessage}
          rows={3}
          maxLength={500}
          disabled={!values.deprecated}
          onChange={(event) => onChange({ deprecationMessage: event.target.value })}
          className={`${INPUT_CLASSES} h-auto resize-y rounded-md! py-2.5 text-sm disabled:opacity-50`}
        />
      </Field>
    </div>
  )
}

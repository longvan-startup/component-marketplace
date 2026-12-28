import { useMessages } from '../../i18n/client'

export function DeprecatedBadge() {
  const t = useMessages().catalog
  return (
    <span className="inline-flex shrink-0 items-center rounded-[4px] border border-amber-600/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-800 [[data-theme=dark]_&]:text-amber-300">
      {t.deprecated}
    </span>
  )
}

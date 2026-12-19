/** Minimalist Phation-style Free vs Pro feature comparison matrix with hairline dividers. */
import type { PricingCompareRow } from '../../../i18n/messages/pricing/details'

function CellValue({
  value,
  includedLabel,
  notIncludedLabel,
}: {
  value: string | boolean
  includedLabel: string
  notIncludedLabel: string
}) {
  if (typeof value === 'string') {
    return (
      <span className="text-xs font-medium tabular-nums text-foreground sm:text-sm">{value}</span>
    )
  }
  if (value) {
    return (
      <span className="inline-grid size-5 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300">
        <span className="sr-only">{includedLabel}</span>
        <svg
          aria-hidden="true"
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }
  return (
    <span className="text-sm text-muted-foreground/60">
      <span className="sr-only">{notIncludedLabel}</span>
      <span aria-hidden="true">–</span>
    </span>
  )
}

export function PricingComparison({
  heading,
  rows,
  includedLabel,
  notIncludedLabel,
}: {
  heading: string
  rows: readonly PricingCompareRow[]
  includedLabel: string
  notIncludedLabel: string
}) {
  return (
    <section aria-label={heading} className="mt-8 w-full">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="py-4 pr-4 text-sm font-medium text-muted-foreground">{heading}</th>
              <th className="w-24 py-4 text-center text-sm font-semibold text-foreground sm:w-32">
                Free
              </th>
              <th className="w-24 py-4 text-center text-sm font-semibold text-primary sm:w-32">
                Pro
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-border/70">
                <td className="py-4 pr-4 text-sm text-foreground/90">{row.label}</td>
                <td className="py-4 text-center">
                  <CellValue
                    value={row.free}
                    includedLabel={includedLabel}
                    notIncludedLabel={notIncludedLabel}
                  />
                </td>
                <td className="py-4 text-center">
                  <CellValue
                    value={row.pro}
                    includedLabel={includedLabel}
                    notIncludedLabel={notIncludedLabel}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/**
 * Types, sample data, default text and the pure math of the Stacked Bars chart.
 * The sample is labelled as sample: pass your own `data` and `series`.
 */
export interface StackedBarsSeries {
  label: string
  color: string
}

export interface StackedBarsDatum {
  label: string
  values: readonly number[]
}

/** `value` stacks the raw numbers, `share` stretches every column to 100%. */
export type StackedBarsMode = 'value' | 'share'

export interface StackedBarsLabels {
  title: string
  note: string
  chart: string
  columns: string
  legend: string
  mode: string
  valueMode: string
  shareMode: string
  period: string
  hint: string
  empty: string
  allHidden: string
}

export const STACKED_BARS_LABELS: StackedBarsLabels = {
  title: 'Traffic mix',
  note: 'Sample data',
  chart: 'Stacked bar chart',
  columns: 'Columns, use the arrow keys to move',
  legend: 'Series, press to show or hide',
  mode: 'Scale',
  valueMode: 'Value',
  shareMode: 'Share',
  period: 'Whole period',
  hint: 'Hover, tap or use the arrow keys to read a column.',
  empty: 'No data to show yet.',
  allHidden: 'Every series is hidden. Turn one back on above.',
}

/* Violet is the Luva accent; teal and amber keep the three series apart on graphite. */
export const STACKED_BARS_SAMPLE_SERIES: readonly StackedBarsSeries[] = [
  { label: 'Direct', color: '#a78bfa' },
  { label: 'Search', color: '#2dd4bf' },
  { label: 'Referral', color: '#fbbf24' },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SAMPLE_VALUES = [
  [1240, 980, 420],
  [1310, 1120, 460],
  [1180, 1290, 510],
  [1420, 1360, 480],
  [1530, 1580, 620],
  [1490, 1710, 590],
  [1610, 1650, 700],
  [1720, 1830, 680],
  [1680, 2010, 760],
  [1840, 2140, 810],
  [1960, 2080, 870],
  [2120, 2290, 940],
]

/** Builds the sample with month names you pass, so it can follow the page language. */
export function sampleStackedBarsData(months: readonly string[] = MONTHS): StackedBarsDatum[] {
  return SAMPLE_VALUES.map((values, index) => ({ label: months[index] ?? MONTHS[index], values }))
}

export const STACKED_BARS_SAMPLE_DATA: readonly StackedBarsDatum[] = sampleStackedBarsData()

export function safeValue(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0
}

/** Sum of the series that are switched on. */
export function visibleTotal(values: readonly number[], hidden: ReadonlySet<number>): number {
  return values.reduce((sum, value, index) => (hidden.has(index) ? sum : sum + safeValue(value)), 0)
}

export function share(value: number, total: number): number {
  return total === 0 ? 0 : Math.round((safeValue(value) / total) * 100)
}

/** Rounds a top value up to a round number whose quarters read cleanly on the axis. */
export function niceCeiling(value: number): number {
  if (!(value > 0)) return 1
  const power = 10 ** Math.floor(Math.log10(value))
  const step = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find((c) => c * power >= value) ?? 10
  return step * power
}

export interface StackedColumn {
  total: number
  /** Column height as a share of the plot, 0 to 1. */
  height: number
  /** Each series as a share of the column, 0 to 1; hidden series are 0. */
  parts: number[]
}

export function layoutColumns(
  data: readonly StackedBarsDatum[],
  seriesCount: number,
  hidden: ReadonlySet<number>,
  mode: StackedBarsMode,
): { columns: StackedColumn[]; ceiling: number } {
  const totals = data.map((datum) => visibleTotal(datum.values, hidden))
  const ceiling = mode === 'share' ? 100 : niceCeiling(Math.max(0, ...totals))
  const columns = data.map((datum, index) => {
    const total = totals[index] ?? 0
    const parts = Array.from({ length: seriesCount }, (_, series) =>
      hidden.has(series) || total === 0 ? 0 : safeValue(datum.values[series]) / total,
    )
    const height = total === 0 ? 0 : mode === 'share' ? 1 : total / ceiling
    return { total, height, parts }
  })
  return { columns, ceiling }
}

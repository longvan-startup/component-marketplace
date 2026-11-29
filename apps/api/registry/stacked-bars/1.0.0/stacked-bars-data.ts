export interface StackedBarsSeries {
  label: string
  color: string
}

export interface StackedBarsDatum {
  label: string
  values: readonly number[]
}

/* Violet keeps the Luva accent; teal and ochre distinguish the example series. */
export const STACKED_BARS_SAMPLE_SERIES = [
  { label: 'Trực tiếp', color: '#6d28d9' },
  { label: 'Tìm kiếm', color: '#0f766e' },
  { label: 'Giới thiệu', color: '#b45309' },
] as const satisfies readonly StackedBarsSeries[]

export const STACKED_BARS_SAMPLE_DATA: readonly StackedBarsDatum[] = [
  { label: 'Mẫu 01', values: [36, 24, 18] },
  { label: 'Mẫu 02', values: [31, 32, 21] },
  { label: 'Mẫu 03', values: [42, 22, 17] },
  { label: 'Mẫu 04', values: [29, 38, 20] },
  { label: 'Mẫu 05', values: [39, 26, 24] },
  { label: 'Mẫu 06', values: [34, 31, 19] },
  { label: 'Mẫu 07', values: [25, 41, 22] },
  { label: 'Mẫu 08', values: [37, 28, 25] },
  { label: 'Mẫu 09', values: [32, 35, 18] },
  { label: 'Mẫu 10', values: [44, 23, 20] },
  { label: 'Mẫu 11', values: [30, 37, 24] },
  { label: 'Mẫu 12', values: [40, 29, 21] },
]

# Stacked Bars 1.1.0

Copy all five files (`stacked-bars.tsx`, `stacked-bars-plot.tsx`, `stacked-bars-data.ts`, `stacked-bars.css`, `stacked-bars-plot.css`) into one directory. The component imports its own stylesheets. It needs React 19 and no chart library.

```tsx
import { StackedBars } from './stacked-bars'

const series = [
  { label: 'Direct', color: '#a78bfa' },
  { label: 'Search', color: '#2dd4bf' },
  { label: 'Referral', color: '#fbbf24' },
]
const data = [
  { label: 'Jan', values: [1200, 860, 420] },
  { label: 'Feb', values: [1320, 910, 480] },
]

export function TrafficChart() {
  return <StackedBars data={data} series={series} labels={{ title: 'Traffic sources' }} />
}
```

Without props the chart shows twelve months of labeled sample data. Each datum has a `label` and a `values` array in series order. `bars` limits the visible columns, `gap` sets the column spacing in pixels, and `mode` starts the chart on raw values (`'value'`) or percentage share (`'share'`). `locale` formats the numbers, for example `vi-VN`. `labels` overrides any visible or screen reader text; the defaults are English.

The readout above the plot shows the total of the active column, or of the whole period when nothing is selected. Click a legend chip to hide a series; the axis rescales to what is left. Hover a column, or focus the plot and use Left/Right, Home, End and Escape. The plot is a keyboard-operable listbox, and an empty message replaces it when there is no data or every series is hidden.

Columns grow in once on mount and ease between states. There is no idle animation, and `prefers-reduced-motion` turns the transitions off. Colours live in `--luva-sb-*` custom properties on `.luva-stacked-bars`, so you can retheme the chart without editing the CSS. The layout adapts to narrow containers through a container query.

Changes from 1.0.0: value/share modes, legend toggles, a readout with totals, a 12-month default, a graphite theme and English default text with a `labels` prop.

This release is MIT licensed under the marketplace-wide component license. React 19 is the only runtime peer dependency.

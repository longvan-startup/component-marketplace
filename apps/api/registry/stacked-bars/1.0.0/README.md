# Stacked Bars 1.0.0

Copy `stacked-bars.tsx`, `stacked-bars-data.ts`, and `stacked-bars.css` into the same directory. The component uses React 19 and has no chart-library dependency.

```tsx
import { StackedBars } from './stacked-bars'
import './stacked-bars.css'

export function TrafficChart() {
  return <StackedBars />
}
```

The default values are labeled sample data. Pass `data` and `series` from your application to show real values. Each datum has a label and a `values` array whose positions match the series order. `bars` limits the visible columns; `gap` sets the spacing in pixels.

Hover a column or use Left/Right, Home, and End to inspect its percentages. The component exposes the chart through a keyboard-operable listbox and renders an empty message when there are no visible data points.

This release is MIT licensed under the marketplace-wide component license. React 19 is the only runtime peer dependency.

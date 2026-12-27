'use client'

import type { CSSProperties, KeyboardEvent } from 'react'
import type { StackedBarsDatum, StackedBarsSeries, StackedColumn } from './stacked-bars-data'
import './stacked-bars-plot.css'

const TICKS = [1, 0.75, 0.5, 0.25, 0]

export function StackedBarsPlot({
  data,
  series,
  columns,
  ceiling,
  share,
  gap,
  grown,
  activeIndex,
  selectedIndex,
  label,
  format,
  onHover,
  onSelect,
  onFocusPlot,
  onBlurPlot,
  onKeyDown,
}: {
  data: readonly StackedBarsDatum[]
  series: readonly StackedBarsSeries[]
  columns: readonly StackedColumn[]
  ceiling: number
  share: boolean
  gap: number
  grown: boolean
  activeIndex: number | null
  selectedIndex: number | null
  label: string
  format: (value: number) => string
  onHover: (index: number | null) => void
  onSelect: (index: number | null) => void
  onFocusPlot: () => void
  onBlurPlot: () => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}) {
  return (
    <div className="luva-stacked-bars__plot-wrap">
      <div className="luva-stacked-bars__ticks" aria-hidden="true">
        {TICKS.map((tick) => (
          <span key={tick} style={{ bottom: `${tick * 100}%` }}>
            {share ? `${tick * 100}%` : format(ceiling * tick)}
          </span>
        ))}
      </div>
      <div className="luva-stacked-bars__grid" aria-hidden="true">
        {TICKS.map((tick) => (
          <span key={tick} style={{ bottom: `${tick * 100}%` }} />
        ))}
      </div>
      <div
        role="listbox"
        aria-label={label}
        aria-activedescendant={
          activeIndex === null ? undefined : `luva-stacked-bars-option-${activeIndex}`
        }
        tabIndex={0}
        onFocus={onFocusPlot}
        onBlur={onBlurPlot}
        onKeyDown={onKeyDown}
        onPointerLeave={() => onHover(null)}
        data-has-active={activeIndex !== null}
        className="luva-stacked-bars__plot"
        style={{ gap: `${Math.max(0, Math.min(gap, 16))}px` }}
      >
        {data.map((datum, index) => {
          const column = columns[index]
          if (!column) return null
          const parts = series
            .map((entry, seriesIndex) =>
              (column.parts[seriesIndex] ?? 0) > 0
                ? `${entry.label} ${format(datum.values[seriesIndex] ?? 0)}`
                : null,
            )
            .filter(Boolean)
            .join(', ')
          return (
            <div
              key={datum.label}
              id={`luva-stacked-bars-option-${index}`}
              role="option"
              tabIndex={-1}
              aria-label={`${datum.label}: ${parts}`}
              aria-selected={selectedIndex === index}
              data-active={activeIndex === index}
              onPointerEnter={() => onHover(index)}
              onPointerDown={() => onSelect(selectedIndex === index ? null : index)}
              className="luva-stacked-bars__option"
              style={{ '--luva-sb-i': index } as CSSProperties}
            >
              <span
                className="luva-stacked-bars__column"
                style={{ height: `${grown ? column.height * 100 : 0}%` }}
              >
                {series.map((entry, seriesIndex) => (
                  <span
                    key={entry.label}
                    className="luva-stacked-bars__segment"
                    data-on={(column.parts[seriesIndex] ?? 0) > 0}
                    style={{
                      backgroundColor: entry.color,
                      flexGrow: column.parts[seriesIndex] ?? 0,
                    }}
                  />
                ))}
              </span>
              <span
                className="luva-stacked-bars__cap"
                aria-hidden="true"
                style={{ bottom: `${grown ? column.height * 100 : 0}%` }}
              >
                {format(column.total)}
              </span>
              <span className="luva-stacked-bars__x" aria-hidden="true">
                {datum.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

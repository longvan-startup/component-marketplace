'use client'

import { type CSSProperties, type KeyboardEvent, useEffect, useMemo, useState } from 'react'
import {
  layoutColumns,
  STACKED_BARS_LABELS,
  STACKED_BARS_SAMPLE_DATA,
  STACKED_BARS_SAMPLE_SERIES,
  type StackedBarsDatum,
  type StackedBarsLabels,
  type StackedBarsMode,
  type StackedBarsSeries,
  safeValue,
  share,
  visibleTotal,
} from './stacked-bars-data'
import { StackedBarsPlot } from './stacked-bars-plot'
import './stacked-bars.css'

export type {
  StackedBarsDatum,
  StackedBarsLabels,
  StackedBarsMode,
  StackedBarsSeries,
} from './stacked-bars-data'

export function StackedBars({
  data = STACKED_BARS_SAMPLE_DATA,
  series = STACKED_BARS_SAMPLE_SERIES,
  bars = 12,
  gap = 6,
  mode: initialMode = 'value',
  labels: labelOverrides,
  locale = 'en-US',
}: {
  data?: readonly StackedBarsDatum[]
  series?: readonly StackedBarsSeries[]
  /** How many columns to show, from the start of `data`. */
  bars?: number
  /** Space between columns in pixels, 0 to 16. */
  gap?: number
  mode?: StackedBarsMode
  labels?: Partial<StackedBarsLabels>
  /** Number format, for example `vi-VN`. */
  locale?: string
}) {
  const labels = { ...STACKED_BARS_LABELS, ...labelOverrides }
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [hidden, setHidden] = useState<ReadonlySet<number>>(new Set())
  const [mode, setMode] = useState<StackedBarsMode>(initialMode)
  const [grown, setGrown] = useState(false)
  const format = useMemo(() => new Intl.NumberFormat(locale).format, [locale])

  /* columns rise from the baseline once, after the first paint */
  useEffect(() => {
    const frame = requestAnimationFrame(() => setGrown(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const visible = data.slice(0, Math.max(0, Math.min(Math.round(bars), data.length)))
  const { columns, ceiling } = layoutColumns(visible, series.length, hidden, mode)
  const candidate = hovered ?? focused ?? selected
  const active = candidate !== null && candidate < visible.length ? candidate : null
  const activeDatum = active === null ? null : visible[active]
  const readoutValues = series.map((_, index) =>
    activeDatum
      ? safeValue(activeDatum.values[index])
      : visible.reduce((sum, datum) => sum + safeValue(datum.values[index]), 0),
  )
  const readoutTotal = visibleTotal(readoutValues, hidden)
  const allHidden = series.length > 0 && hidden.size >= series.length

  const select = (index: number | null) => {
    setHovered(null)
    setFocused(index)
    setSelected(index)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!visible.length) return
    if (event.key === 'Escape') return select(null)
    const current = active ?? -1
    const last = visible.length - 1
    const next =
      event.key === 'ArrowRight'
        ? Math.min(last, current + 1)
        : event.key === 'ArrowLeft'
          ? Math.max(0, current - 1)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    select(next)
  }

  const toggleSeries = (index: number) =>
    setHidden((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })

  return (
    <section className="luva-stacked-bars" aria-label={labels.chart}>
      <header className="luva-stacked-bars__header">
        <div>
          <h2 className="luva-stacked-bars__title">{labels.title}</h2>
          <p className="luva-stacked-bars__note">{labels.note}</p>
        </div>
        <fieldset className="luva-stacked-bars__mode">
          <legend className="luva-stacked-bars__sr">{labels.mode}</legend>
          {(['value', 'share'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => setMode(option)}
            >
              {option === 'value' ? labels.valueMode : labels.shareMode}
            </button>
          ))}
        </fieldset>
      </header>

      {visible.length === 0 ? (
        <p className="luva-stacked-bars__empty">{labels.empty}</p>
      ) : (
        <>
          <div className="luva-stacked-bars__readout" aria-live="polite">
            <div className="luva-stacked-bars__total">
              <span>{activeDatum ? activeDatum.label : labels.period}</span>
              <strong>{format(readoutTotal)}</strong>
            </div>
            <ul className="luva-stacked-bars__legend" aria-label={labels.legend}>
              {series.map((entry, index) => (
                <li key={entry.label}>
                  <button
                    type="button"
                    aria-pressed={!hidden.has(index)}
                    onClick={() => toggleSeries(index)}
                    style={{ '--luva-sb-color': entry.color } as CSSProperties}
                  >
                    <span className="luva-stacked-bars__swatch" aria-hidden="true" />
                    <span className="luva-stacked-bars__name">{entry.label}</span>
                    <span className="luva-stacked-bars__value">
                      {hidden.has(index)
                        ? '–'
                        : mode === 'share'
                          ? `${share(readoutValues[index] ?? 0, readoutTotal)}%`
                          : format(readoutValues[index] ?? 0)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {allHidden ? (
            <p className="luva-stacked-bars__empty">{labels.allHidden}</p>
          ) : (
            <StackedBarsPlot
              data={visible}
              series={series}
              columns={columns}
              ceiling={ceiling}
              share={mode === 'share'}
              gap={gap}
              grown={grown}
              activeIndex={active}
              selectedIndex={selected}
              label={labels.columns}
              format={format}
              onHover={setHovered}
              onSelect={select}
              onFocusPlot={() => setFocused((current) => current ?? selected)}
              onBlurPlot={() => setFocused(null)}
              onKeyDown={handleKeyDown}
            />
          )}
          <p className="luva-stacked-bars__hint">{labels.hint}</p>
        </>
      )}
    </section>
  )
}

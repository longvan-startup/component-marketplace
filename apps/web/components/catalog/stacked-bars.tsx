'use client'

import type { KeyboardEvent } from 'react'
import { useState } from 'react'
import type { StackedBarsDatum, StackedBarsSeries } from '../../features/demo/stacked-bars-data'
import {
  STACKED_BARS_SAMPLE_DATA,
  STACKED_BARS_SAMPLE_SERIES,
} from '../../features/demo/stacked-bars-data'
import './stacked-bars.css'

export type { StackedBarsDatum, StackedBarsSeries } from '../../features/demo/stacked-bars-data'

function safeValue(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0
}

function percentage(value: number, total: number): number {
  return total === 0 ? 0 : Math.round((value / total) * 100)
}

export function StackedBars({
  data = STACKED_BARS_SAMPLE_DATA,
  series = STACKED_BARS_SAMPLE_SERIES,
  bars = 8,
  gap = 6,
}: {
  data?: readonly StackedBarsDatum[]
  series?: readonly StackedBarsSeries[]
  bars?: number
  gap?: number
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const visibleBars = data.slice(0, Math.max(0, Math.min(Math.round(bars), data.length)))
  const candidateIndex = hoveredIndex ?? focusedIndex ?? selectedIndex
  const activeIndex =
    candidateIndex !== null && candidateIndex < visibleBars.length ? candidateIndex : null
  const activeBar = activeIndex === null ? null : visibleBars[activeIndex]
  const maxTotal = Math.max(
    1,
    ...visibleBars.map((bar) => bar.values.reduce((sum, value) => sum + safeValue(value), 0)),
  )

  const selectIndex = (index: number) => {
    setHoveredIndex(null)
    setFocusedIndex(index)
    setSelectedIndex(index)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!visibleBars.length) return
    const current = activeIndex ?? 0
    let next: number | null = null
    if (event.key === 'ArrowRight') next = Math.min(visibleBars.length - 1, current + 1)
    if (event.key === 'ArrowLeft') next = Math.max(0, current - 1)
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = visibleBars.length - 1
    if (next === null) return
    event.preventDefault()
    selectIndex(next)
  }

  return (
    <section className="luva-stacked-bars" aria-label="Biểu đồ cột chồng">
      <header className="luva-stacked-bars__header">
        <div>
          <h2 className="luva-stacked-bars__title">Phân bổ theo nguồn</h2>
          <p className="luva-stacked-bars__note">Dữ liệu minh hoạ</p>
        </div>
      </header>

      {visibleBars.length === 0 ? (
        <p className="luva-stacked-bars__empty">Chưa có dữ liệu để hiển thị.</p>
      ) : (
        <>
          <ul className="luva-stacked-bars__legend" aria-label="Chú giải">
            {series.map((entry) => (
              <li key={entry.label}>
                <span aria-hidden="true" style={{ backgroundColor: entry.color }} />
                {entry.label}
              </li>
            ))}
          </ul>

          <div className="luva-stacked-bars__chart">
            {activeBar ? (
              <div
                id="luva-stacked-bars-tooltip"
                role="tooltip"
                className="luva-stacked-bars__tooltip"
              >
                <strong>{activeBar.label}</strong>
                {series.map((entry, seriesIndex) => {
                  const total = activeBar.values.reduce((sum, value) => sum + safeValue(value), 0)
                  const value = safeValue(activeBar.values[seriesIndex])
                  return (
                    <span key={entry.label}>
                      {entry.label} {percentage(value, total)}%
                    </span>
                  )
                })}
              </div>
            ) : (
              <p className="luva-stacked-bars__hint">
                Di chuột hoặc dùng phím mũi tên để xem từng cột.
              </p>
            )}

            <div
              role="listbox"
              aria-label="Các cột dữ liệu minh hoạ"
              aria-activedescendant={
                activeIndex === null ? undefined : `luva-stacked-bars-option-${activeIndex}`
              }
              aria-describedby={activeBar ? 'luva-stacked-bars-tooltip' : undefined}
              tabIndex={0}
              onFocus={() => setFocusedIndex((current) => current ?? selectedIndex ?? 0)}
              onBlur={() => setFocusedIndex(null)}
              onKeyDown={handleKeyDown}
              className="luva-stacked-bars__plot"
              style={{ gap: `${Math.max(0, Math.min(gap, 16))}px` }}
            >
              {visibleBars.map((bar, index) => {
                const total = bar.values.reduce((sum, value) => sum + safeValue(value), 0)
                const selected = selectedIndex === index
                const label = series
                  .map((entry, seriesIndex) => {
                    const value = safeValue(bar.values[seriesIndex])
                    return `${entry.label} ${percentage(value, total)}%`
                  })
                  .join(', ')

                return (
                  <div
                    key={bar.label}
                    id={`luva-stacked-bars-option-${index}`}
                    role="option"
                    tabIndex={-1}
                    aria-label={`${bar.label}: ${label}`}
                    aria-selected={selected}
                    data-active={activeIndex === index}
                    onPointerEnter={() => setHoveredIndex(index)}
                    onPointerLeave={() => setHoveredIndex(null)}
                    onPointerDown={() => setSelectedIndex(selected ? null : index)}
                    className="luva-stacked-bars__option"
                  >
                    <span
                      className="luva-stacked-bars__column"
                      style={{ height: `${Math.max(4, (total / maxTotal) * 100)}%` }}
                    >
                      {series.map((entry, seriesIndex) => {
                        const value = safeValue(bar.values[seriesIndex])
                        return (
                          <span
                            key={entry.label}
                            className="luva-stacked-bars__segment"
                            style={{
                              backgroundColor: entry.color,
                              height: `${total === 0 ? 0 : (value / total) * 100}%`,
                            }}
                          />
                        )
                      })}
                    </span>
                  </div>
                )
              })}
            </div>
            <div className="luva-stacked-bars__axis" aria-hidden="true">
              <span>{visibleBars[0]?.label}</span>
              <span>{visibleBars.at(-1)?.label}</span>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

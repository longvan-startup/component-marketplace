import { describe, expect, test } from 'bun:test'
import { truncateToUtcHour } from '../installs/record-install'
import { buildInstallStatsSeries, resolveInstallStatsWindow } from './install-stats'

describe('admin install stats helpers', () => {
  const now = new Date('2026-12-24T09:35:22.456Z')

  test('truncateToUtcHour zeroes minutes, seconds, and milliseconds in UTC', () => {
    expect(truncateToUtcHour(now).toISOString()).toBe('2026-12-24T09:00:00.000Z')
  })

  test('resolveInstallStatsWindow builds 24 hourly UTC buckets for today and yesterday', () => {
    const today = resolveInstallStatsWindow('today', now)
    expect(today.granularity).toBe('hour')
    expect(today.buckets).toHaveLength(24)
    expect(today.start.toISOString()).toBe('2026-12-24T00:00:00.000Z')
    expect(today.end.toISOString()).toBe('2026-12-25T00:00:00.000Z')
    expect(today.buckets[23]?.toISOString()).toBe('2026-12-24T23:00:00.000Z')

    const yesterday = resolveInstallStatsWindow('yesterday', now)
    expect(yesterday.granularity).toBe('hour')
    expect(yesterday.buckets).toHaveLength(24)
    expect(yesterday.start.toISOString()).toBe('2026-12-23T00:00:00.000Z')
    expect(yesterday.end.toISOString()).toBe('2026-12-24T00:00:00.000Z')
  })

  test('resolveInstallStatsWindow builds 7 and 30 daily UTC buckets inclusive of today', () => {
    const seven = resolveInstallStatsWindow('7d', now)
    expect(seven.granularity).toBe('day')
    expect(seven.buckets).toHaveLength(7)
    expect(seven.start.toISOString()).toBe('2026-12-18T00:00:00.000Z')
    expect(seven.end.toISOString()).toBe('2026-12-25T00:00:00.000Z')

    const thirty = resolveInstallStatsWindow('30d', now)
    expect(thirty.granularity).toBe('day')
    expect(thirty.buckets).toHaveLength(30)
    expect(thirty.start.toISOString()).toBe('2026-11-25T00:00:00.000Z')
  })

  test('buildInstallStatsSeries zero-fills missing buckets and totals counts', () => {
    const window = resolveInstallStatsWindow('7d', now)
    const { series, total } = buildInstallStatsSeries(window.buckets, [
      { bucket: '2026-12-18T00:00:00.000Z', count: 3 },
      { bucket: new Date('2026-12-24T00:00:00.000Z'), count: 5 },
    ])

    expect(series).toHaveLength(7)
    expect(series[0]).toEqual({ bucket: '2026-12-18T00:00:00.000Z', count: 3 })
    expect(series[1]).toEqual({ bucket: '2026-12-19T00:00:00.000Z', count: 0 })
    expect(series[6]).toEqual({ bucket: '2026-12-24T00:00:00.000Z', count: 5 })
    expect(total).toBe(8)
  })
})

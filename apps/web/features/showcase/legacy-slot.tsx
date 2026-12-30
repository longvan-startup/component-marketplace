'use client'

import { StackedBars } from '@marketplace/web-kit/catalog/stacked-bars/stacked-bars'
import {
  STACKED_BARS_SAMPLE_SERIES,
  sampleStackedBarsData,
} from '@marketplace/web-kit/catalog/stacked-bars/stacked-bars-data'
/**
 * Lazy loader for the 11 pre-codegen showcase widgets so live sample pages can
 * compose every Luva component without inflating the initial /components bundle.
 */
import { localizedDemoSrc } from '@marketplace/web-kit/i18n/config'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { type ComponentType, useEffect, useMemo, useState } from 'react'
import { useMessages } from '../../i18n/client'
import { type DemoTheme, demoFrameSandbox } from '../demo/demo-bridge'

type LazyComponent = ComponentType<Record<string, unknown>>

const LEGACY_LOADERS: Record<
  string,
  { loader: () => Promise<LazyComponent>; props: Record<string, unknown> }
> = {
  'market-candle-chart': {
    loader: () =>
      import('../craft/market-candle/market-candle').then(
        (m) => m.MarketCandleChart as LazyComponent,
      ),
    props: { volatility: 50, candles: 42 },
  },
  'metallic-card': {
    loader: () =>
      import('../craft/metallic-card/metallic-card').then(
        (m) => m.MetallicIdentityCard as LazyComponent,
      ),
    props: { tilt: 15, sheen: 78 },
  },
  'vinyl-sleeve': {
    loader: () =>
      import('../craft/vinyl-sleeve/vinyl-sleeve').then(
        (m) => m.VinylSleevePlayer as LazyComponent,
      ),
    props: { rpm: 33, lift: 24 },
  },
  'paper-fold': {
    loader: () =>
      import('../craft/paper-fold/paper-fold').then((m) => m.PaperFoldSheet as LazyComponent),
    props: { shade: 34, stiffness: 16 },
  },
  'command-vault': {
    loader: () =>
      import('../craft/command-vault/command-vault').then(
        (m) => m.KineticCommandVault as LazyComponent,
      ),
    props: { scramble: 9, holdMs: 360 },
  },
  'split-flap': {
    loader: () =>
      import('../craft/split-flap/split-flap').then((m) => m.SplitFlapBoard as LazyComponent),
    props: { flipMs: 75, cascade: 32, initialLines: ['SOLARI 042', 'GATE B14 ON'] },
  },
  'vernier-ruler': {
    loader: () =>
      import('../craft/vernier-ruler/vernier-ruler').then(
        (m) => m.TactileVernierRuler as LazyComponent,
      ),
    props: { friction: 90, magnify: 14 },
  },
}

const PULSE_SERIES_PALETTE = ['#2563eb', '#10b981', '#f59e0b'] as const

function StackedBarsInline({ seriesLabels }: { seriesLabels?: readonly [string, string, string] }) {
  const m = useMessages().craft.stackedBars
  const data = useMemo(() => sampleStackedBarsData(m.months), [m.months])
  const series = useMemo(
    () =>
      STACKED_BARS_SAMPLE_SERIES.map((entry, index) => ({
        ...entry,
        color: seriesLabels ? (PULSE_SERIES_PALETTE[index] ?? entry.color) : entry.color,
        label: seriesLabels?.[index] ?? m.series[index] ?? entry.label,
      })),
    [m.series, seriesLabels],
  )
  return (
    <div className="w-full min-w-0 rounded-2xl bg-zinc-950 p-4 text-zinc-100">
      <StackedBars
        data={data}
        series={series}
        bars={12}
        gap={6}
        labels={m.labels}
        locale={m.locale}
      />
    </div>
  )
}

export function LegacyShowcaseWidget({
  slug,
  theme,
  bare = true,
  widgetProps,
}: {
  slug: string
  theme: DemoTheme
  bare?: boolean
  widgetProps?: Record<string, unknown>
}) {
  const locale = useLocale()
  const messages = useMessages()
  const [Loaded, setLoaded] = useState<LazyComponent | null>(null)
  const entry = LEGACY_LOADERS[slug]

  useEffect(() => {
    setLoaded(null)
    if (!entry) return
    let active = true
    void entry.loader().then((Comp) => {
      if (active) setLoaded(() => Comp)
    })
    return () => {
      active = false
    }
  }, [entry])

  if (slug === 'stacked-bars') {
    const customSeries = widgetProps?.seriesLabels as readonly [string, string, string] | undefined
    return <StackedBarsInline seriesLabels={customSeries} />
  }

  if (slug === 'glass-bubble' || slug === 'image-accordion' || slug === 'stone-skip') {
    const rt = messages.demo.runtime
    const src =
      slug === 'glass-bubble'
        ? `/runtime/glass-bubble/index.html?${new URLSearchParams({
            lang: locale,
            theme,
            title: messages.demo.frameTitle('Glass Bubble'),
            label: rt.glassBubbleLabel,
            instructions: rt.glassBubbleInstructions,
            reset: rt.glassBubbleReset,
            position: rt.glassBubblePositionTemplate,
          })}`
        : `${localizedDemoSrc(`/runtime/${slug}`, locale)}?theme=${theme}`
    return (
      <div className="h-[380px] w-full min-w-0 overflow-hidden rounded-2xl border border-border/70">
        <iframe
          src={src}
          title={messages.demo.frameTitle(slug)}
          sandbox={demoFrameSandbox()}
          className="h-full w-full border-0"
        />
      </div>
    )
  }

  if (!Loaded || !entry) {
    return (
      <p
        role="status"
        className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-border/70 text-xs text-muted-foreground"
      >
        {messages.showcase.loadingWidget}
      </p>
    )
  }

  return (
    <div className="w-full min-w-0">
      <Loaded {...entry.props} {...widgetProps} theme={theme} bare={bare} />
    </div>
  )
}

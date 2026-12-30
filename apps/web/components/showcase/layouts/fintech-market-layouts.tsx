'use client'

/**
 * Single-component Neobank Workspace, Private Card Showcase, and Spot Trading
 * Terminal layouts — each screen showcases ONE component surrounded by native
 * domain context panels (never mounting two catalog components together).
 */
import type { DemoTheme } from '../../../features/demo/demo-bridge'
import type { ComponentSceneConfig } from '../../../features/showcase/component-scenes'
import { ShowcaseSlot } from '../../../features/showcase/showcase-slot'
import { useMessages } from '../../../i18n/client'
import type { SceneCopyEntry } from '../../../i18n/messages/showcase-scenes-a'

interface LayoutProps {
  config: ComponentSceneConfig
  copy: SceneCopyEntry
  theme: DemoTheme
}

const KOVA_RECIPIENT = {
  name: 'TRAN MINH ANH',
  bankName: 'Techcombank',
  accountNumber: '1903 8842 9910',
} as const

export function FintechAppLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const showcaseMsg = useMessages().showcase
  const kova = showcaseMsg.chrome.kova
  const custom = showcaseMsg.custom
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'
  const divide = light ? 'divide-zinc-200' : 'divide-zinc-800/90'
  const surface = light ? 'bg-white border-zinc-200' : 'bg-[#111218] border-zinc-800/90'
  const railBg = light ? 'bg-white' : 'bg-[#0c0d12]'

  if (config.slug === 'metallic-card') {
    return (
      <div
        className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
          light ? 'bg-white text-slate-950' : 'bg-[#08090c] text-zinc-100'
        }`}
      >
        <header className={`border-b px-5 py-3.5 sm:px-8 ${hairline}`}>
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
            </div>
            <nav aria-label={config.brand} className="hidden items-center gap-6 text-xs sm:flex">
              {copy.nav.map((label, i) => (
                <span key={label} className={i === 0 ? 'font-semibold' : muted}>
                  {label}
                </span>
              ))}
            </nav>
            <span
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${light ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'}`}
            >
              {copy.ctaPrimary}
            </span>
          </div>
        </header>
        <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <p className={`font-mono text-[10.5px] tracking-[0.16em] uppercase ${muted}`}>
              {copy.kicker}
            </p>
            <h1 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-4xl">
              {copy.title}
            </h1>
            <p className={`text-sm leading-6 ${muted}`}>{copy.subtitle}</p>
          </div>
          <div className="lg:col-span-7">
            <ShowcaseSlot
              slug="metallic-card"
              theme={theme}
              bare
              widgetProps={{ defaultPreset: 'gold', holderOverride: 'VESPERA RESERVE' }}
            />
          </div>
        </div>
      </div>
    )
  }

  const isTransfer = config.slug === 'vietqr-transfer-pad'
  const activeNavIdx = isTransfer ? 1 : 0

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light
          ? isTransfer
            ? 'bg-[#edf7f3] text-slate-950'
            : 'bg-[#eef4fb] text-slate-950'
          : isTransfer
            ? 'bg-[#07110e] text-zinc-100'
            : 'bg-[#080d17] text-zinc-100'
      }`}
    >
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside className={`border-b p-5 lg:border-b-0 lg:border-r ${hairline} ${railBg}`}>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-md"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="mt-5 flex flex-row gap-1.5 lg:flex-col">
            {copy.nav.map((label, idx) => (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  idx === activeNavIdx
                    ? isTransfer
                      ? 'bg-emerald-700 text-white'
                      : 'bg-blue-700 text-white'
                    : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 p-5 sm:p-7">
          <div
            className={`mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b pb-3.5 ${hairline}`}
          >
            <h1 className="text-lg font-semibold tracking-tight sm:text-xl">{copy.title}</h1>
            <span className={`font-mono text-[11px] uppercase ${muted}`}>{copy.kicker}</span>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <ShowcaseSlot
              slug={config.slug}
              theme={theme}
              bare
              className="lg:col-span-7"
              widgetProps={
                isTransfer
                  ? { accentTone: 'emerald', recipient: KOVA_RECIPIENT, initialAmount: 1_250_000 }
                  : { accounts: custom.kovaAccounts }
              }
            />

            <aside className={`space-y-4 rounded-2xl border p-5 lg:col-span-5 ${surface}`}>
              {isTransfer ? (
                <>
                  <div>
                    <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                      {kova.contactsHeading}
                    </p>
                    <ul className={`mt-3 divide-y text-xs ${divide}`}>
                      {kova.contacts.map((c) => (
                        <li key={c.name} className="flex items-center justify-between gap-2 py-2.5">
                          <span className={c.active ? 'font-semibold' : ''}>{c.name}</span>
                          <span className={`font-mono text-[11px] ${muted}`}>{c.bank}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <dl className={`space-y-2 border-t pt-3 text-xs ${hairline}`}>
                    <div className="flex justify-between gap-2">
                      <dt className={muted}>{kova.sourceLabel}</dt>
                      <dd className="font-mono font-medium">{kova.sourceValue}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className={muted}>{kova.limitLabel}</dt>
                      <dd className="font-mono font-medium">{kova.limitValue}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <div>
                  <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                    {kova.billsHeading}
                  </p>
                  <ul className={`mt-3 divide-y text-xs ${divide}`}>
                    {kova.bills.map((b) => (
                      <li key={b.name} className="py-2.5">
                        <p className="font-medium">{b.name}</p>
                        <p className={`mt-0.5 text-[11px] ${muted}`}>{b.meta}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

export function TradingTerminalLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const showcaseMsg = useMessages().showcase
  const apex = showcaseMsg.chrome.apex
  const custom = showcaseMsg.custom
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'
  const divide = light ? 'divide-zinc-200' : 'divide-zinc-800/90'
  const surface = light ? 'bg-white border-zinc-200' : 'bg-[#0e1016] border-zinc-800/90'
  const isCandle = config.slug === 'market-candle-chart'
  const isBook = config.slug === 'live-order-book'

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light
          ? isCandle || isBook
            ? 'bg-[#edf2f7] text-slate-950'
            : 'bg-[#eff3fc] text-slate-950'
          : 'bg-[#07090e] text-zinc-100'
      }`}
    >
      <header
        className={`border-b px-4 py-3 sm:px-6 ${hairline} ${light ? 'bg-white' : 'bg-[#0b0c10]'}`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
            </div>
            <nav aria-label={config.brand} className="hidden items-center gap-4 text-xs sm:flex">
              {copy.nav.map((label, i) => (
                <span key={label} className={i === 0 ? 'font-semibold' : muted}>
                  {label}
                </span>
              ))}
            </nav>
          </div>
          <span className={`font-mono text-[11px] ${muted}`}>{copy.title}</span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl p-4 sm:p-6">
        {isCandle || isBook ? (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <ShowcaseSlot
              slug={config.slug}
              theme={theme}
              bare
              className={isCandle ? 'lg:col-span-8' : 'lg:col-span-7'}
              widgetProps={
                isBook
                  ? { externalPair: 'BTC' }
                  : { symbol: 'NVDA', exchange: 'APEX · SPOT', defaultTimeframe: '1W' }
              }
            />
            <aside
              className={`space-y-4 rounded-2xl border p-4 sm:p-5 ${surface} ${
                isCandle ? 'lg:col-span-4' : 'lg:col-span-5'
              }`}
            >
              {isCandle ? (
                <>
                  <div>
                    <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                      {apex.watchlistHeading}
                    </p>
                    <ul className={`mt-3 divide-y font-mono text-xs ${divide}`}>
                      {apex.watchlist.map((w) => (
                        <li key={w.sym} className="flex items-center justify-between py-2.5">
                          <span className="font-semibold">{w.sym}</span>
                          <span className="flex items-center gap-2 tabular-nums">
                            <span>{w.price}</span>
                            <span className={w.up ? 'text-emerald-500' : 'text-rose-500'}>
                              {w.delta}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <dl className={`space-y-2 border-t pt-3 text-xs ${hairline}`}>
                    {apex.sessionRows.map((r) => (
                      <div key={r.label} className="flex justify-between gap-2">
                        <dt className={muted}>{r.label}</dt>
                        <dd className="font-mono font-medium">{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <div>
                  <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                    {apex.tradesHeading}
                  </p>
                  <div
                    className={`mt-3 grid grid-cols-3 border-b pb-2 font-mono text-[10px] ${hairline} ${muted}`}
                  >
                    <span>{apex.tradeCols[0]}</span>
                    <span className="text-right">{apex.tradeCols[1]}</span>
                    <span className="text-right">{apex.tradeCols[2]}</span>
                  </div>
                  <ul className={`divide-y font-mono text-xs tabular-nums ${divide}`}>
                    {apex.trades.map((tr) => (
                      <li key={tr.time} className="grid grid-cols-3 py-2">
                        <span className={tr.buy ? 'text-emerald-500' : 'text-rose-500'}>
                          {tr.price}
                        </span>
                        <span className="text-right">{tr.size}</span>
                        <span className={`text-right ${muted}`}>{tr.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[190px_minmax(0,1fr)]">
            <nav aria-label={config.brand} className="flex flex-row gap-1.5 lg:flex-col">
              {copy.nav.map((label, i) => (
                <span
                  key={label}
                  className={`rounded-lg px-3 py-2 text-xs font-medium ${
                    i === 1 ? (light ? 'bg-zinc-900 text-white' : 'bg-zinc-800 text-white') : muted
                  }`}
                >
                  {label}
                </span>
              ))}
            </nav>
            <div className="space-y-4">
              <div className={`flex items-baseline justify-between border-b pb-3 ${hairline}`}>
                <h1 className="text-base font-semibold tracking-tight sm:text-lg">{copy.title}</h1>
                <span className={`font-mono text-[11px] ${muted}`}>{copy.kicker}</span>
              </div>
              <ShowcaseSlot
                slug={config.slug}
                theme={theme}
                bare
                widgetProps={{ seriesLabels: custom.pulseSeries }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

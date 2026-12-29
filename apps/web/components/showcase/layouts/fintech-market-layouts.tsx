'use client'

/**
 * Neobank / Private Banking Workspace and Institutional Trading Terminal
 * layouts for finance, ledger, card, and market-data components.
 */
import type { DemoTheme } from '../../../features/demo/demo-bridge'
import type { ComponentSceneConfig } from '../../../features/showcase/component-scenes'
import { ShowcaseSlot } from '../../../features/showcase/showcase-slot'
import type { SceneCopyEntry } from '../../../i18n/messages/showcase-scenes-a'

interface LayoutProps {
  config: ComponentSceneConfig
  copy: SceneCopyEntry
  theme: DemoTheme
}

export function FintechAppLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'
  const railBg = light ? 'bg-white' : 'bg-[#0c0d12]'

  return (
    <div
      className={`min-h-full w-full transition-colors duration-200 ${
        light ? 'bg-[#f4f4f6] text-zinc-950' : 'bg-[#08090c] text-zinc-100'
      }`}
    >
      <div className="mx-auto grid min-h-full max-w-6xl grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)]">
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
                  idx === 0 ? (light ? 'bg-zinc-900 text-white' : 'bg-zinc-800 text-white') : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>

          <div className={`mt-6 hidden flex-col gap-2.5 border-t pt-5 lg:flex ${hairline}`}>
            {copy.highlights.map((item) => (
              <p key={item} className={`text-[11px] leading-4 ${muted}`}>
                {item}
              </p>
            ))}
          </div>
        </aside>

        <div className="min-w-0 p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className={`font-mono text-[10px] tracking-[0.16em] uppercase ${muted}`}>
                {copy.kicker}
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em]">{copy.title}</h1>
              <p className={`mt-1 text-xs leading-5 sm:text-sm ${muted}`}>{copy.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${hairline} ${muted}`}
              >
                {copy.ctaSecondary}
              </span>
              <span
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  light ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'
                }`}
              >
                {copy.ctaPrimary}
              </span>
            </div>
          </div>

          {config.companionSlug ? (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              <ShowcaseSlot slug={config.slug} theme={theme} className="lg:col-span-6" />
              <ShowcaseSlot slug={config.companionSlug} theme={theme} className="lg:col-span-6" />
            </div>
          ) : (
            <div className="mx-auto max-w-2xl">
              <ShowcaseSlot slug={config.slug} theme={theme} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function TradingTerminalLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'

  return (
    <div
      className={`min-h-full w-full transition-colors duration-200 ${
        light ? 'bg-[#f6f6f7] text-zinc-950' : 'bg-[#07080b] text-zinc-100'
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
          <span className={`font-mono text-[11px] ${muted}`}>{copy.kicker}</span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{copy.title}</h1>
            <p className={`mt-1 text-xs sm:text-sm ${muted}`}>{copy.subtitle}</p>
          </div>
          <span
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
              light ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'
            }`}
          >
            {copy.ctaPrimary}
          </span>
        </div>

        {config.companionSlug ? (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <ShowcaseSlot slug={config.slug} theme={theme} className="lg:col-span-8" />
            <ShowcaseSlot slug={config.companionSlug} theme={theme} className="lg:col-span-4" />
          </div>
        ) : (
          <ShowcaseSlot slug={config.slug} theme={theme} />
        )}

        <div className={`mt-6 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3 ${hairline}`}>
          {copy.highlights.map((item) => (
            <p key={item} className={`text-xs ${muted}`}>
              {item}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}

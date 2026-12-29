'use client'

/**
 * Split-screen Auth / Checkout / Workspace layout and Minimalist Developer
 * Platform landing layout for forms, receipts, CLI bars, and button systems.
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

export function AuthCheckoutSplitLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'

  return (
    <div
      className={`grid min-h-full w-full grid-cols-1 transition-colors duration-200 lg:grid-cols-12 ${
        light ? 'bg-[#faf9f5] text-zinc-950' : 'bg-[#08080b] text-zinc-100'
      }`}
    >
      <aside
        className={`flex flex-col justify-between gap-8 border-b p-6 sm:p-9 lg:col-span-5 lg:border-b-0 lg:border-r ${hairline} ${
          light ? 'bg-[#efede6]' : 'bg-[#0e0f14]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <span className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
            {copy.kicker}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-semibold leading-[1.15] tracking-[-0.03em] sm:text-3xl">
            {copy.title}
          </h1>
          <p className={`text-sm leading-6 ${muted}`}>{copy.subtitle}</p>
        </div>

        <ul className={`flex flex-col gap-2.5 border-t pt-5 text-xs ${hairline}`}>
          {copy.highlights.map((item, idx) => (
            <li key={item} className="flex items-baseline gap-2.5">
              <span className={`font-mono text-[10px] ${muted}`}>0{idx + 1}</span>
              <span className={muted}>{item}</span>
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex min-w-0 flex-col justify-center p-5 sm:p-10 lg:col-span-7">
        <div className="mx-auto w-full max-w-xl">
          <ShowcaseSlot slug={config.slug} theme={theme} />
        </div>
      </div>
    </div>
  )
}

export function DevDocsLandingLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'

  return (
    <div
      className={`min-h-full w-full transition-colors duration-200 ${
        light ? 'bg-[#f9f9fa] text-zinc-950' : 'bg-[#09090b] text-zinc-100'
      }`}
    >
      <header className={`border-b ${hairline}`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="hidden items-center gap-6 text-xs sm:flex">
            {copy.nav.map((label, i) => (
              <span key={label} className={i === 0 ? 'font-medium' : muted}>
                {label}
              </span>
            ))}
          </nav>
          <span
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
              light ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'
            }`}
          >
            {copy.ctaPrimary}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`font-mono text-[11px] tracking-[0.18em] uppercase ${muted}`}>
            {copy.kicker}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-[1.1] tracking-[-0.035em] sm:text-5xl">
            {copy.title}
          </h1>
          <p className={`mt-3 text-sm leading-6 sm:text-base ${muted}`}>{copy.subtitle}</p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <ShowcaseSlot slug={config.slug} theme={theme} />
        </div>

        <div className={`mt-10 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3 ${hairline}`}>
          {copy.highlights.map((item, idx) => (
            <div key={item} className="flex flex-col gap-1">
              <span className={`font-mono text-[10px] ${muted}`}>0{idx + 1}</span>
              <p className="text-xs font-medium leading-5 sm:text-sm">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

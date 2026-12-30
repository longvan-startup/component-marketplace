'use client'

/**
 * Authentic multi-panel application screens for Keystone ID 2FA Sign-In,
 * Northstar Cloud Project Settings, Mori Objects Order Confirmation, and
 * Archive Studio Client Dossier Workspace.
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

export function AuthWorkspaceLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const showcaseMsg = useMessages().showcase
  const chrome = showcaseMsg.chrome
  const custom = showcaseMsg.custom
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'
  const surface = light ? 'bg-white border-zinc-200' : 'bg-[#101117] border-zinc-800/90'

  if (config.slug === 'kinetic-otp-vault') {
    const c = chrome.auth
    return (
      <div
        className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
          light ? 'bg-[#ebf5f7] text-slate-950' : 'bg-[#070d10] text-slate-100'
        }`}
      >
        <header
          className={`border-b px-5 py-3.5 sm:px-8 ${hairline} ${light ? 'bg-white' : 'bg-[#0d0e13]'}`}
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
            </div>
            <span className={`text-xs ${muted}`}>{copy.nav[2]}</span>
          </div>
        </header>
        <div className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-6 p-5 sm:p-8 lg:grid-cols-12">
          <div className={`rounded-2xl border p-6 lg:col-span-5 ${surface}`}>
            <p className={`font-mono text-[10px] tracking-[0.16em] uppercase ${muted}`}>
              {c.sessionHeading}
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight">{copy.title}</h2>
            <p className={`mt-1 text-xs leading-5 ${muted}`}>{copy.subtitle}</p>
            <dl
              className={`mt-5 divide-y border-t text-xs ${hairline} ${
                light ? 'divide-zinc-200' : 'divide-zinc-800/90'
              }`}
            >
              {c.rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-2 py-2.5">
                  <dt className={muted}>{r.label}</dt>
                  <dd className="font-mono font-medium">{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={`rounded-2xl border p-6 sm:p-8 lg:col-span-7 ${surface}`}>
            <ShowcaseSlot slug="kinetic-otp-vault" theme={theme} bare />
            <div
              className={`mt-6 flex items-center justify-between border-t pt-4 text-xs ${hairline} ${muted}`}
            >
              <span>{copy.ctaPrimary}</span>
              <span>{copy.ctaSecondary}</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (config.slug === 'hold-to-confirm') {
    const c = chrome.cloud
    return (
      <div
        className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
          light ? 'bg-[#f1f5f9] text-slate-950' : 'bg-[#08090c] text-zinc-100'
        }`}
      >
        <header
          className={`border-b px-5 py-3 sm:px-8 ${hairline} ${light ? 'bg-white' : 'bg-[#0c0d12]'}`}
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
              <span className={`text-xs ${muted}`}>/ prod-ap-southeast</span>
            </div>
            <span className={`font-mono text-[11px] ${muted}`}>{config.mockDomain}</span>
          </div>
        </header>
        <div className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 gap-6 px-5 py-7 sm:px-8 md:grid-cols-[190px_minmax(0,1fr)]">
          <nav aria-label={config.brand} className="flex flex-row gap-1.5 md:flex-col">
            {copy.nav.map((label, idx) => (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  idx === 2 ? 'bg-rose-500/12 font-semibold text-rose-500' : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>
          <div className="space-y-5">
            <div className={`rounded-2xl border p-5 ${surface}`}>
              <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                {c.generalHeading}
              </p>
              <dl className={`mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2`}>
                {c.rows.map((r) => (
                  <div
                    key={r.label}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs ${hairline}`}
                  >
                    <dt className={muted}>{r.label}</dt>
                    <dd className="mt-0.5 font-mono font-semibold">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="space-y-3">
              <div>
                <h1 className="text-base font-semibold tracking-tight">{copy.title}</h1>
                <p className={`mt-0.5 text-xs ${muted}`}>{copy.subtitle}</p>
              </div>
              <ShowcaseSlot
                slug="hold-to-confirm"
                theme={theme}
                bare
                widgetProps={{ labels: custom.holdLabels }}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (config.slug === 'paper-fold') {
    const c = chrome.order
    return (
      <div
        className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
          light ? 'bg-[#f6f4ef] text-stone-950' : 'bg-[#09090d] text-zinc-100'
        }`}
      >
        <header className={`border-b px-5 py-3.5 sm:px-8 ${hairline}`}>
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
            <span className={`font-mono text-[10.5px] uppercase ${muted}`}>{copy.kicker}</span>
          </div>
        </header>
        <div className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-6 p-5 sm:p-8 lg:grid-cols-12">
          <div className={`rounded-2xl border p-6 lg:col-span-5 ${surface}`}>
            <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
              {c.summaryHeading}
            </p>
            <h1 className="mt-2 text-lg font-semibold tracking-tight">{copy.title}</h1>
            <ul
              className={`mt-4 divide-y border-t text-xs ${hairline} ${
                light ? 'divide-stone-200' : 'divide-zinc-800/90'
              }`}
            >
              {c.items.map((item) => (
                <li key={item.name} className="flex justify-between gap-2 py-2.5">
                  <span>{item.name}</span>
                  <span className="font-mono font-medium">{item.price}</span>
                </li>
              ))}
            </ul>
            <div
              className={`mt-2 flex justify-between border-t pt-3 text-sm font-semibold ${hairline}`}
            >
              <span>{c.totalLabel}</span>
              <span className="font-mono">{c.totalValue}</span>
            </div>
            <p className={`mt-3 text-xs ${muted}`}>{c.statusNote}</p>
          </div>
          <div className="lg:col-span-7">
            <ShowcaseSlot
              slug="paper-fold"
              theme={theme}
              bare
              widgetProps={{
                receipt: {
                  kicker: copy.kicker,
                  title: config.brand,
                  midRows: c.items.map((it) => [it.name, it.price] as [string, string]),
                  botRows: [
                    [c.totalLabel, c.totalValue],
                    ['Kyoto Studio', '#MO-8421'],
                  ],
                },
              }}
            />
          </div>
        </div>
      </div>
    )
  }

  const isWeather = config.slug === 'pixel-weather-diorama'
  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light
          ? isWeather
            ? 'bg-[#eaf4fc] text-slate-950'
            : 'bg-[#f2f0fa] text-slate-950'
          : isWeather
            ? 'bg-[#070e17] text-zinc-100'
            : 'bg-[#0a0912] text-zinc-100'
      }`}
    >
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside
          className={`border-b p-5 lg:border-b-0 lg:border-r ${hairline} ${light ? 'bg-white' : 'bg-[#0d0e13]'}`}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="mt-5 flex flex-row gap-1.5 lg:flex-col">
            {copy.nav.map((label, idx) => (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  idx === (isWeather ? 0 : 1)
                    ? isWeather
                      ? 'bg-sky-600 text-white'
                      : light
                        ? 'bg-zinc-900 text-white'
                        : 'bg-zinc-800 text-white'
                    : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>
        </aside>
        <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8">
          <div
            className={`mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b pb-3.5 ${hairline}`}
          >
            <h1 className="text-lg font-semibold tracking-tight">{copy.title}</h1>
            <span className={`font-mono text-[11px] ${muted}`}>
              {isWeather ? copy.kicker : chrome.docs.archiveMeta}
            </span>
          </div>
          <ShowcaseSlot
            slug={config.slug}
            theme={theme}
            bare
            widgetProps={
              config.slug === 'spring-file-stack'
                ? { labels: custom.stackLabels }
                : config.slug === 'pixel-weather-diorama'
                  ? { city: 'Tokyo', defaultWeather: 'rain', tempOverride: 14 }
                  : undefined
            }
          />
        </div>
      </div>
    </div>
  )
}

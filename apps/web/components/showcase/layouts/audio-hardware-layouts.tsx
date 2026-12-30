'use client'

/**
 * OS Sound Preferences (Forma Audio), Vinyl Listening Room (Hana Records),
 * and Hardware Synth Chassis (Modulo Synth) showcase layouts.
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

export function FormaAudioSettingsLayout({ config, theme }: LayoutProps) {
  const light = theme === 'light'
  const c = useMessages().showcase.chrome.formaAudio
  const muted = light ? 'text-slate-600' : 'text-slate-400'
  const hairline = light ? 'border-slate-200' : 'border-slate-800/90'
  const surface = light ? 'bg-white border-slate-200' : 'bg-[#10151f] border-slate-800/90'

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light ? 'bg-[#edf2f7] text-slate-950' : 'bg-[#090c12] text-slate-100'
      }`}
    >
      <div className="mx-auto grid min-h-screen max-w-5xl grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)]">
        <aside
          className={`border-b p-5 md:border-b-0 md:border-r ${hairline} ${
            light ? 'bg-[#f7fafe]' : 'bg-[#0d111a]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="mt-5 flex flex-row flex-wrap gap-1 md:flex-col">
            {c.sidebar.map((label, idx) => (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  idx === 1 ? (light ? 'bg-zinc-900 text-white' : 'bg-zinc-800 text-white') : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>
        </aside>

        <div className="space-y-5 p-5 sm:p-7">
          <div className={`rounded-2xl border p-4 sm:p-5 ${surface}`}>
            <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
              {c.devicesHeading}
            </p>
            <ul className={`mt-3 divide-y ${light ? 'divide-zinc-200' : 'divide-zinc-800/90'}`}>
              {c.devices.map((dev) => (
                <li
                  key={dev.name}
                  className="flex items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <span className={dev.active ? 'font-semibold' : muted}>{dev.name}</span>
                  <span
                    className={`font-mono text-[10.5px] ${dev.active ? 'text-emerald-500' : muted}`}
                  >
                    {dev.meta}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`rounded-2xl border p-5 ${surface}`}>
            <p className={`mb-4 font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
              {c.volumeHeading}
            </p>
            <ShowcaseSlot
              slug="tactile-volume-slider"
              theme={theme}
              bare
              widgetProps={{ defaultValue: 76 }}
            />
          </div>

          <div
            className={`grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-3 ${surface}`}
          >
            {c.specs.map((spec) => (
              <div key={spec.label} className="text-xs">
                <p className={muted}>{spec.label}</p>
                <p className="mt-0.5 font-mono font-semibold">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function AudioHardwareLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const chrome = useMessages().showcase.chrome
  const isVinyl = config.slug === 'vinyl-sleeve'
  const muted = light ? (isVinyl ? 'text-emerald-950/65' : 'text-slate-600') : 'text-zinc-400'
  const hairline = light
    ? isVinyl
      ? 'border-emerald-900/12'
      : 'border-slate-300/80'
    : 'border-zinc-800/90'
  const surface = light
    ? isVinyl
      ? 'bg-[#fafdf9] border-emerald-900/12'
      : 'bg-[#f8fafc] border-slate-300/80'
    : isVinyl
      ? 'bg-[#111813] border-emerald-950'
      : 'bg-[#13161d] border-zinc-800/90'

  return (
    <div
      className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
        light
          ? isVinyl
            ? 'bg-[#ebf3ec] text-emerald-950'
            : 'bg-[#e6e9ef] text-slate-950'
          : isVinyl
            ? 'bg-[#0a0f0b] text-emerald-50'
            : 'bg-[#0c0e13] text-zinc-100'
      }`}
    >
      <header
        className={`border-b px-5 py-3 sm:px-8 ${hairline} ${
          light
            ? isVinyl
              ? 'bg-[#f5faf5]'
              : 'bg-white'
            : isVinyl
              ? 'bg-[#0e140f]'
              : 'bg-[#101319]'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="hidden items-center gap-5 text-xs sm:flex">
            {copy.nav.map((label, i) => (
              <span key={label} className={i === 0 ? 'font-semibold' : muted}>
                {label}
              </span>
            ))}
          </nav>
          <span className={`font-mono text-[10.5px] uppercase ${muted}`}>{copy.kicker}</span>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-start gap-5 p-5 sm:p-7 lg:grid-cols-12">
        <aside className={`rounded-2xl border p-5 lg:col-span-4 ${surface}`}>
          {isVinyl ? (
            <div className="space-y-4">
              <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                {chrome.hana.specHeading}
              </p>
              <dl
                className={`divide-y text-xs ${light ? 'divide-stone-200' : 'divide-zinc-800/90'}`}
              >
                {chrome.hana.specs.map((row) => (
                  <div key={row.label} className="flex justify-between gap-2 py-2">
                    <dt className={muted}>{row.label}</dt>
                    <dd className="font-mono font-medium">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <div className={`border-t pt-3 ${hairline}`}>
                <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                  {chrome.hana.sideHeading}
                </p>
                <ul className="mt-2 space-y-1.5 font-mono text-[11px]">
                  {chrome.hana.tracks.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                {chrome.modulo.bankHeading}
              </p>
              <ul className="space-y-2">
                {chrome.modulo.patches.map((p) => (
                  <li
                    key={p.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs ${
                      p.active
                        ? light
                          ? 'border-orange-500/50 bg-orange-500/10 font-semibold'
                          : 'border-orange-400/50 bg-orange-500/12 font-semibold'
                        : hairline
                    }`}
                  >
                    <span>{p.name}</span>
                    <span className={`font-mono text-[10px] ${muted}`}>{p.id}</span>
                  </li>
                ))}
              </ul>
              <p className={`border-t pt-3 font-mono text-[10.5px] ${hairline} ${muted}`}>
                {chrome.modulo.routing}
              </p>
            </div>
          )}
        </aside>

        <div className={`rounded-2xl border p-5 sm:p-6 lg:col-span-8 ${surface}`}>
          <ShowcaseSlot
            slug={config.slug}
            theme={theme}
            bare
            widgetProps={isVinyl ? { initialAlbum: 2, rpm: 45 } : { defaultChannel: 'filter' }}
          />
        </div>
      </div>
    </div>
  )
}

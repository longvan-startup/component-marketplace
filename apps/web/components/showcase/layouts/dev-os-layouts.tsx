'use client'

/**
 * Developer Docs (Forge CLI), Design System Spec (Cinder UI), and OS Hardware
 * Preferences (Forma OS) multi-panel layouts with authentic navigation sidebars.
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

export function DevOsLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const showcaseMsg = useMessages().showcase
  const d = showcaseMsg.chrome.docs
  const custom = showcaseMsg.custom
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'
  const surface = light ? 'bg-white border-zinc-200' : 'bg-[#101117] border-zinc-800/90'

  const isCli = config.slug === 'command-vault'
  const isSettings = config.slug === 'tactile-controls'
  const isMatrix = config.slug === 'pixel-matrix-board'
  const isRetro = config.slug === 'pixel-retro-controls'
  const sidebarItems = isCli
    ? d.cliSidebar
    : isSettings
      ? d.osSidebar
      : isMatrix || isRetro
        ? [...copy.nav]
        : d.uiSidebar
  const activeIdx = isCli || isMatrix || isRetro ? 0 : 1
  const lightBg = isCli
    ? 'bg-[#eff4f8]'
    : isSettings
      ? 'bg-[#edf2f7]'
      : isMatrix
        ? 'bg-[#eef2f6]'
        : isRetro
          ? 'bg-[#eef8f2]'
          : 'bg-[#fdf2f5]'
  const activeNavClass = isCli
    ? 'bg-slate-900 text-white'
    : isSettings
      ? 'bg-orange-600 text-white'
      : isMatrix
        ? 'bg-amber-600 text-white'
        : isRetro
          ? 'bg-emerald-600 text-white'
          : 'bg-rose-600 text-white'

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light ? `${lightBg} text-slate-950` : 'bg-[#090a0e] text-zinc-100'
      }`}
    >
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 md:grid-cols-[205px_minmax(0,1fr)]">
        <aside
          className={`border-b p-5 md:border-b-0 md:border-r ${hairline} ${
            light ? 'bg-white' : 'bg-[#0d0e13]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="mt-5 flex flex-row flex-wrap gap-1 md:flex-col">
            {sidebarItems.map((label, idx) => (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  idx === activeIdx ? activeNavClass : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 p-5 sm:p-8">
          <div className={`mb-6 border-b pb-4 ${hairline}`}>
            <p className={`font-mono text-[10px] tracking-[0.16em] uppercase ${muted}`}>
              {copy.kicker}
            </p>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
              {copy.title}
            </h1>
            <p className={`mt-1 text-xs leading-5 sm:text-sm ${muted}`}>{copy.subtitle}</p>
          </div>

          {isCli ? (
            <div className="space-y-5">
              <p className="text-xs font-semibold">{d.cliStep1}</p>
              <ShowcaseSlot
                slug="command-vault"
                theme={theme}
                bare
                widgetProps={{ pkgTarget: '@forge/cli@latest', envKey: 'FORGE_API_KEY=' }}
              />
              <div className={`rounded-2xl border p-4 ${surface}`}>
                <p className="text-xs font-semibold">{d.cliStep2}</p>
                <code className={`mt-2 block font-mono text-xs ${muted}`}>$ {d.cliNextCmd}</code>
              </div>
            </div>
          ) : (
            <div className={`rounded-2xl border p-5 sm:p-6 ${surface}`}>
              <ShowcaseSlot
                slug={config.slug}
                theme={theme}
                bare
                widgetProps={
                  isSettings
                    ? { labels: custom.switchLabels }
                    : config.slug === 'sculpted-buttons'
                      ? { labels: custom.buttonLabels }
                      : isMatrix
                        ? { defaultPalette: 'amber', initialText: 'API 99.98 OK · 14MS' }
                        : isRetro
                          ? { initialLevel: 7, initialXp: 60, accentColor: '#10b981' }
                          : undefined
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

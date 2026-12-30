'use client'

/**
 * Dispatches any Luva component slug to its dedicated, customized multi-panel
 * product page layout using an authentic independent brand identity.
 */
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import type { DemoTheme } from '../../features/demo/demo-bridge'
import { getComponentScene, getGeneratedSceneCopy } from '../../features/showcase/component-scenes'
import { useMessages } from '../../i18n/client'
import { AudioHardwareLayout, FormaAudioSettingsLayout } from './layouts/audio-hardware-layouts'
import { KlangMasteringLayout, OndaMusicAppLayout } from './layouts/audio-player-layouts'
import { AuthWorkspaceLayout } from './layouts/auth-workspace-layouts'
import { DevOsLayout } from './layouts/dev-os-layouts'
import { EditorialMagazineLayout } from './layouts/editorial-magazine-layout'
import { FintechAppLayout, TradingTerminalLayout } from './layouts/fintech-market-layouts'
import { FullBleedHeroLayout } from './layouts/full-bleed-hero-layout'
import { ReaderTransitLayout } from './layouts/reader-transit-layout'

export function ComponentSceneRenderer({
  slug,
  componentName,
  theme,
}: {
  slug: string
  componentName?: string
  theme: DemoTheme
}) {
  const locale = useLocale()
  const m = useMessages().showcase
  const config = getComponentScene(slug)
  const copy =
    getGeneratedSceneCopy(slug, locale) ?? m.scenes[slug] ?? m.fallbackScene(componentName ?? slug)

  switch (config.layout) {
    case 'full-bleed-hero':
      return <FullBleedHeroLayout config={config} copy={copy} theme={theme} />
    case 'editorial-magazine':
      return <EditorialMagazineLayout config={config} copy={copy} theme={theme} />
    case 'fintech-app':
      return <FintechAppLayout config={config} copy={copy} theme={theme} />
    case 'trading-terminal':
      return <TradingTerminalLayout config={config} copy={copy} theme={theme} />
    case 'auth-checkout-split':
      return <AuthWorkspaceLayout config={config} copy={copy} theme={theme} />
    case 'dev-docs-landing':
      return <DevOsLayout config={config} copy={copy} theme={theme} />
    case 'audio-room':
      if (config.slug === 'spectrum-audio-player')
        return <OndaMusicAppLayout config={config} copy={copy} theme={theme} />
      if (config.slug === 'studio-eq-mixer')
        return <KlangMasteringLayout config={config} copy={copy} theme={theme} />
      if (config.slug === 'tactile-volume-slider')
        return <FormaAudioSettingsLayout config={config} copy={copy} theme={theme} />
      return <AudioHardwareLayout config={config} copy={copy} theme={theme} />
    case 'reader-transit':
      return <ReaderTransitLayout config={config} copy={copy} theme={theme} />
  }
}

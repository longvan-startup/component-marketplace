'use client'

/**
 * Dispatches any Luva component slug to its dedicated, seamless product page
 * layout archetype using an authentic independent brand identity.
 */
import type { DemoTheme } from '../../features/demo/demo-bridge'
import { getComponentScene } from '../../features/showcase/component-scenes'
import { useMessages } from '../../i18n/client'
import { AudioRoomLayout, ReaderTransitLayout } from './layouts/audio-and-reader-layouts'
import { FintechAppLayout, TradingTerminalLayout } from './layouts/fintech-market-layouts'
import { EditorialMagazineLayout, FullBleedHeroLayout } from './layouts/hero-editorial-layouts'
import { AuthCheckoutSplitLayout, DevDocsLandingLayout } from './layouts/split-and-dev-layouts'

export function ComponentSceneRenderer({
  slug,
  componentName,
  theme,
}: {
  slug: string
  componentName?: string
  theme: DemoTheme
}) {
  const m = useMessages().showcase
  const config = getComponentScene(slug)
  const copy = m.scenes[slug] ?? m.fallbackScene(componentName ?? slug)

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
      return <AuthCheckoutSplitLayout config={config} copy={copy} theme={theme} />
    case 'dev-docs-landing':
      return <DevDocsLandingLayout config={config} copy={copy} theme={theme} />
    case 'audio-room':
      return <AudioRoomLayout config={config} copy={copy} theme={theme} />
    case 'reader-transit':
      return <ReaderTransitLayout config={config} copy={copy} theme={theme} />
  }
}

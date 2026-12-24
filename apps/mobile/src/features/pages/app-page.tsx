/** Picks the page on top of the tabs and wraps it in the shared page frame. */
import type { CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import type { SharedValue } from 'react-native-reanimated'

import type { PageRoute } from '../../shell/nav/routes'
import { SecurityPage } from '../account/security/security-page'
import { NewThreadPage } from '../community/thread/new-thread-page'
import { ThreadPage } from '../community/thread/thread-page'
import { FaqPage, GuidesPage, LegalPage } from './docs/doc-pages'
import { PageScreen } from './page-screen'
import { PricingPage } from './pricing/pricing-page'
import { VerifyPage } from './verify-page'

export function AppPage({
  route,
  items,
  scrollY,
}: {
  route: PageRoute
  items: readonly CatalogComponent[]
  scrollY: SharedValue<number>
}) {
  const [anchor, setAnchor] = useState<{ y: number } | null>(null)
  const community = route.name === 'thread' || route.name === 'new-thread'
  return (
    <PageScreen scrollY={scrollY} anchor={anchor} footer={!community}>
      {route.name === 'pricing' ? <PricingPage /> : null}
      {route.name === 'guides' ? <GuidesPage /> : null}
      {route.name === 'faq' ? <FaqPage /> : null}
      {route.name === 'legal' ? (
        <LegalPage section={route.section} onJump={(y) => setAnchor({ y })} />
      ) : null}
      {route.name === 'security' ? <SecurityPage /> : null}
      {route.name === 'verify' ? <VerifyPage ok={route.ok} /> : null}
      {route.name === 'thread' ? <ThreadPage threadId={route.id} /> : null}
      {route.name === 'new-thread' ? <NewThreadPage items={items} start={route} /> : null}
    </PageScreen>
  )
}

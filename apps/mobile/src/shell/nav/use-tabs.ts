/** Bottom tabs: the active one, sideways swipes between them, and the header scroll. */
import { useCallback, useMemo, useState } from 'react'
import { PanResponder } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'

import { useLocale } from '../../i18n/locale-context'
import { resolveSwipeTabDelta } from '../../motion/springs'
import type { MobileTabId, TabDescriptor } from '../../ui/floating-tab-bar'

const TAB_ORDER: readonly MobileTabId[] = ['explore', 'catalog', 'community', 'account']

export function useTabs() {
  const { t } = useLocale()
  const scrollY = useSharedValue(0)
  const [activeTab, setTab] = useState<MobileTabId>('explore')
  const [visit, setVisit] = useState(0)

  /* a new tab starts at its top, so the header comes back */
  const setActiveTab = useCallback(
    (tab: MobileTabId) => {
      scrollY.value = 0
      setTab(tab)
      setVisit((count) => count + 1)
    },
    [scrollY],
  )

  const tabs: TabDescriptor[] = useMemo(
    () => [
      { id: 'explore', label: t('tabExplore'), icon: 'explore' },
      { id: 'catalog', label: t('tabCatalog'), icon: 'catalog' },
      { id: 'community', label: t('tabCommunity'), icon: 'community' },
      { id: 'account', label: t('tabAccount'), icon: 'account' },
    ],
    [t],
  )

  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 26 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.8,
        onPanResponderRelease: (_, gesture) => {
          const delta = resolveSwipeTabDelta(gesture.dx, gesture.vx)
          if (delta === 0) return
          const currentIndex = TAB_ORDER.indexOf(activeTab)
          const nextTab = TAB_ORDER[currentIndex + delta]
          if (nextTab) setActiveTab(nextTab)
        },
      }),
    [activeTab, setActiveTab],
  )

  return { activeTab, visit, setActiveTab, scrollY, tabs, panHandlers: swipeResponder.panHandlers }
}

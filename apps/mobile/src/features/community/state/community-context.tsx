/** What the hub, the thread page and the composer share: joined groups and the sample data. */
import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'

import { type DemoState, initialDemoState } from '../../../data/community/demo-state'
import type { ApiOptions } from '../../../data/http/api-client'
import { joinedStore } from '../../../data/synced-slugs/stores'
import { useSession } from '../../../shell/session/session-context'

interface Community {
  live: boolean
  api: ApiOptions
  demo: DemoState
  changeDemo: (change: (state: DemoState) => DemoState) => void
  joined: readonly string[]
  toggleJoin: (slug: string) => void
}

const CommunityContext = createContext<Community | null>(null)

export function CommunityProvider({ children }: { children: ReactNode }) {
  const { mode, apiBaseUrl } = useSession()
  const [demo, changeDemo] = useState(initialDemoState)
  const joined = useSyncExternalStore(joinedStore.subscribe, joinedStore.read)
  const api = useMemo(() => ({ baseUrl: apiBaseUrl }), [apiBaseUrl])

  const value = useMemo<Community>(
    () => ({
      live: mode === 'live',
      api,
      demo,
      changeDemo,
      joined,
      toggleJoin: joinedStore.toggle,
    }),
    [mode, api, demo, joined],
  )
  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>
}

export function useCommunity(): Community {
  const community = useContext(CommunityContext)
  if (!community) throw new Error('useCommunity needs a CommunityProvider')
  return community
}

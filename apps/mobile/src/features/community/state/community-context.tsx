/** What the hub, the thread page and the composer share: joined groups and the sample data. */
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { type DemoState, initialDemoState } from '../../../data/community/demo-state'
import { loadJoined, saveJoined } from '../../../data/community/joined'
import type { ApiOptions } from '../../../data/http/api-client'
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
  const [joined, setJoined] = useState<readonly string[]>([])
  const latest = useRef(joined)
  latest.current = joined
  const api = useMemo(() => ({ baseUrl: apiBaseUrl }), [apiBaseUrl])

  useEffect(() => {
    let active = true
    void loadJoined().then((slugs) => {
      if (active) setJoined(slugs)
    })
    return () => {
      active = false
    }
  }, [])

  const toggleJoin = useCallback((slug: string) => {
    const current = latest.current
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug]
    setJoined(next)
    saveJoined(next)
  }, [])

  const value = useMemo<Community>(
    () => ({ live: mode === 'live', api, demo, changeDemo, joined, toggleJoin }),
    [mode, api, demo, joined, toggleJoin],
  )
  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>
}

export function useCommunity(): Community {
  const community = useContext(CommunityContext)
  if (!community) throw new Error('useCommunity needs a CommunityProvider')
  return community
}

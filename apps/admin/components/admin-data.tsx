'use client'

import type { AdminStatsResponse } from '@marketplace/shared'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { resolveSessionAdminGate } from '../features/admin/admin-access'
import {
  AdminAccessError,
  type AdminBlock,
  type AdminItem,
  type AdminSource,
  getAdminSource,
} from '../features/admin/admin-source'

export type AdminStatus = 'loading' | 'ready' | AdminBlock
/** `null` creates a component; a slug edits that one. */
export type EditorTarget = { slug: string | null } | null

type AdminDataValue = {
  apiMode: ApiMode
  status: AdminStatus
  items: AdminItem[]
  apiStats: AdminStatsResponse | null
  source: AdminSource
  reload: () => Promise<void>
  /** Puts a saved row in the list; `previousSlug` when an edit renamed it. */
  upsert: (item: AdminItem, previousSlug?: string) => void
  /** Flips a row at once, then asks the API; puts it back if the API says no. */
  togglePublished: (slug: string, published: boolean) => Promise<boolean>
  editor: EditorTarget
  openEditor: (slug: string | null) => void
  closeEditor: () => void
  toast: { id: number; message: string } | null
  announce: (message: string) => void
}

const AdminDataContext = createContext<AdminDataValue | null>(null)

/** Loads the admin list and stats once for the whole admin area, gating non-admins
 * immediately from the session role in live mode without waiting for a 403.
 * @param apiMode Selects the live or mock admin source.
 * @param children The admin pages.
 */
export function AdminDataProvider({
  apiMode,
  children,
}: {
  apiMode: ApiMode
  children: React.ReactNode
}) {
  const source = useMemo(() => getAdminSource(apiMode), [apiMode])
  const { user, status: sessionStatus, refreshSession } = useNavSession()
  const gate = resolveSessionAdminGate(apiMode, sessionStatus, user)
  const [status, setStatus] = useState<AdminStatus>('loading')
  const [items, setItems] = useState<AdminItem[]>([])
  const [apiStats, setApiStats] = useState<AdminStatsResponse | null>(null)
  const [editor, setEditor] = useState<EditorTarget>(null)
  const [toast, setToast] = useState<AdminDataValue['toast']>(null)

  const refreshStats = useCallback(() => {
    void source
      .stats()
      .then(setApiStats)
      .catch(() => {})
  }, [source])

  const loadData = useCallback(async () => {
    setStatus('loading')
    try {
      const [list, stats] = await Promise.all([source.listAll(), source.stats()])
      setItems(list)
      setApiStats(stats)
      setStatus('ready')
    } catch (error) {
      setStatus(error instanceof AdminAccessError ? error.block : 'unavailable')
    }
  }, [source])

  const reload = useCallback(async () => {
    if (gate === 'unavailable') {
      await refreshSession()
      return
    }
    if (gate !== 'allow') return
    await loadData()
  }, [gate, loadData, refreshSession])

  useEffect(() => {
    if (gate !== 'allow') {
      setStatus(gate)
      return
    }
    void loadData()
  }, [gate, loadData])

  const upsert = useCallback(
    (item: AdminItem, previousSlug?: string) => {
      setItems((current) => {
        const key = previousSlug ?? item.slug
        const at = current.findIndex((row) => row.slug === key)
        if (at === -1) return [item, ...current]
        return current.map((row, index) => (index === at ? item : row))
      })
      refreshStats()
    },
    [refreshStats],
  )

  const togglePublished = useCallback(
    async (slug: string, published: boolean) => {
      const flip = (value: boolean) =>
        setItems((current) =>
          current.map((row) => (row.slug === slug ? { ...row, isPublished: value } : row)),
        )
      flip(published)
      try {
        upsert(await source.setPublished(slug, published))
        return true
      } catch {
        flip(!published)
        return false
      }
    },
    [source, upsert],
  )

  const announce = useCallback((message: string) => {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, message }))
  }, [])

  const value = useMemo(
    () => ({
      apiMode,
      status,
      items,
      apiStats,
      source,
      reload,
      upsert,
      togglePublished,
      editor,
      openEditor: (slug: string | null) => setEditor({ slug }),
      closeEditor: () => setEditor(null),
      toast,
      announce,
    }),
    [
      apiMode,
      status,
      items,
      apiStats,
      source,
      reload,
      upsert,
      togglePublished,
      editor,
      toast,
      announce,
    ],
  )
  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}

/** Reads the admin data owned by the nearest `AdminDataProvider`.
 * @returns The admin list, overview stats, load status and shared admin actions.
 * @throws If rendered outside `AdminDataProvider`.
 */
export function useAdminData(): AdminDataValue {
  const value = useContext(AdminDataContext)
  if (!value) throw new Error('Admin components must be inside AdminDataProvider')
  return value
}

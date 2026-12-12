'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  AdminAccessError,
  type AdminBlock,
  type AdminItem,
  type AdminSource,
  getAdminSource,
} from '../../features/admin/admin-source'
import type { ApiMode } from '../../features/auth/auth-source'

export type AdminStatus = 'loading' | 'ready' | AdminBlock
/** `null` creates a component; a slug edits that one. */
export type EditorTarget = { slug: string | null } | null

type AdminDataValue = {
  status: AdminStatus
  items: AdminItem[]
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

/** Loads the admin list once for the whole admin area and shares it between
 * the overview, the components table and the command menu.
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
  const [status, setStatus] = useState<AdminStatus>('loading')
  const [items, setItems] = useState<AdminItem[]>([])
  const [editor, setEditor] = useState<EditorTarget>(null)
  const [toast, setToast] = useState<AdminDataValue['toast']>(null)

  const reload = useCallback(async () => {
    setStatus('loading')
    try {
      setItems(await source.listAll())
      setStatus('ready')
    } catch (error) {
      setStatus(error instanceof AdminAccessError ? error.block : 'unavailable')
    }
  }, [source])

  useEffect(() => {
    void reload()
  }, [reload])

  const upsert = useCallback((item: AdminItem, previousSlug?: string) => {
    setItems((current) => {
      const key = previousSlug ?? item.slug
      const at = current.findIndex((row) => row.slug === key)
      if (at === -1) return [item, ...current]
      return current.map((row, index) => (index === at ? item : row))
    })
  }, [])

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
      status,
      items,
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
    [status, items, source, reload, upsert, togglePublished, editor, toast, announce],
  )
  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}

/** Reads the admin data owned by the nearest `AdminDataProvider`.
 * @returns The admin list, its load status and the shared admin actions.
 * @throws If rendered outside `AdminDataProvider`.
 */
export function useAdminData(): AdminDataValue {
  const value = useContext(AdminDataContext)
  if (!value) throw new Error('Admin components must be inside AdminDataProvider')
  return value
}

import type { AuthUser, CatalogComponent } from '@marketplace/shared'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { fetchCatalogList } from '../catalog-client'
import { fetchSessionUser, signInWithEmail, signOutFromApi } from '../data/auth-client'
import { type CatalogFilterState, DEFAULT_CATALOG_FILTER } from '../data/catalog-filter'
import { MOBILE_CATALOG_FIXTURES } from '../data/catalog-fixtures'
import { useLocale } from '../i18n/locale-context'
import { clearSessionToken, readSessionToken, saveSessionToken } from '../session-token'
import { useCommunityState } from './use-community-state'

const DEMO_USER: AuthUser = {
  id: 'demo-mobile-user',
  name: 'Luva Tester',
  email: 'tester@luva.ui',
  emailVerified: true,
  role: 'user',
}

export function useMobileAppState(apiBaseUrl: string) {
  const { t } = useLocale()
  const [items, setItems] = useState<readonly CatalogComponent[]>(MOBILE_CATALOG_FIXTURES)
  const [catalogStatus, setCatalogStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [sourceMode, setSourceMode] = useState<'live' | 'demo'>('demo')
  const [filter, setFilter] = useState<CatalogFilterState>(DEFAULT_CATALOG_FILTER)

  const [user, setUser] = useState<AuthUser | null>(null)
  const [isDemoSession, setIsDemoSession] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const currentAuthor = useMemo(
    () => (user ? { id: user.id, name: user.name } : { id: 'guest-mobile', name: 'Guest' }),
    [user],
  )

  const community = useCommunityState(apiBaseUrl, currentAuthor)

  const loadCatalog = useCallback(async () => {
    setCatalogStatus('loading')
    try {
      const page = await fetchCatalogList({ apiBaseUrl, pageSize: 24 })
      setItems(page.items)
      setSourceMode('live')
      setCatalogStatus('ready')
    } catch {
      setItems(MOBILE_CATALOG_FIXTURES)
      setSourceMode('demo')
      setCatalogStatus('ready')
    }
  }, [apiBaseUrl])

  useEffect(() => {
    void loadCatalog()
  }, [loadCatalog])

  useEffect(() => {
    let active = true
    readSessionToken()
      .then((token) => (token ? fetchSessionUser(apiBaseUrl, token) : null))
      .then((sessionUser) => {
        if (active && sessionUser) setUser(sessionUser)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [apiBaseUrl])

  const signIn = useCallback(
    async (email: string, password: string) => {
      setSigningIn(true)
      setAuthError(null)
      try {
        const result = await signInWithEmail(apiBaseUrl, { email: email.trim(), password })
        await saveSessionToken(result.token)
        setUser(result.user)
        setIsDemoSession(false)
      } catch (err) {
        const message = err instanceof Error ? err.message : ''
        setAuthError(
          message === 'INVALID_CREDENTIALS'
            ? t('accountAuthErrorInvalid')
            : t('accountAuthErrorNetwork'),
        )
      } finally {
        setSigningIn(false)
      }
    },
    [apiBaseUrl, t],
  )

  const demoSignIn = useCallback(() => {
    setAuthError(null)
    setUser(DEMO_USER)
    setIsDemoSession(true)
  }, [])

  const signOut = useCallback(async () => {
    if (!isDemoSession) {
      const token = await readSessionToken().catch(() => null)
      await signOutFromApi(apiBaseUrl, token).catch(() => false)
      await clearSessionToken().catch(() => undefined)
    }
    setUser(null)
    setIsDemoSession(false)
  }, [apiBaseUrl, isDemoSession])

  return {
    items,
    catalogStatus,
    sourceMode,
    filter,
    setFilter,
    loadCatalog,
    ...community,
    user,
    isDemoSession,
    signingIn,
    authError,
    signIn,
    demoSignIn,
    signOut,
  }
}

/**
 * Role changes, Pro given by hand and their log (`/admin/users/:id/*`,
 * `/admin/audit-log`, issue #559). Same mock/HTTP split as `admin-source.ts`.
 */
import {
  type AdminAuditEntryDto,
  adminAuditLogResponseSchema,
  type ChangeUserRoleRequest,
  type GrantProRequest,
} from '@marketplace/shared'
import { ApiClientError, apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { MOCK_ADMIN_USERS } from '../../mocks/admin-users'
import { AdminRequestError } from './admin-source'

export interface AuditPage {
  items: AdminAuditEntryDto[]
  total: number
}

export interface AccessSource {
  setRole(userId: string, body: ChangeUserRoleRequest): Promise<void>
  grantPro(userId: string, body: GrantProRequest): Promise<void>
  revokePro(userId: string, reason: string): Promise<void>
  auditLog(page: number, pageSize: number): Promise<AuditPage>
}

function toRequestError(error: unknown): unknown {
  if (!(error instanceof ApiClientError)) return error
  return new AdminRequestError(error.status, error.message, error.code)
}

export function createHttpAccessSource(
  deps: { fetchImpl?: typeof fetch; publicApiUrl?: string } = {},
): AccessSource {
  const send = async (path: string, body: unknown, method: 'POST' | 'PATCH' = 'POST') => {
    // Revoking answers 204, and the shared client reads every success as JSON.
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const response = await (deps.fetchImpl ?? fetch)(input, init)
      return response.status === 204 ? new Response('null') : response
    }) as typeof fetch
    try {
      await apiMutateJson(path, body, { ...deps, fetchImpl, method, credentials: 'include' })
    } catch (error) {
      throw toRequestError(error)
    }
  }
  const user = (id: string) => `/admin/users/${encodeURIComponent(id)}`

  return {
    setRole: (id, body) => send(`${user(id)}/role`, body, 'PATCH'),
    grantPro: (id, body) => send(`${user(id)}/pro`, body),
    revokePro: (id, reason) => send(`${user(id)}/pro/revoke`, { reason }),
    auditLog: async (page, pageSize) => {
      try {
        const payload = await apiFetchJson<unknown>(
          `/admin/audit-log?page=${page}&pageSize=${pageSize}`,
          { ...deps, credentials: 'include' },
        )
        return adminAuditLogResponseSchema.parse(payload)
      } catch (error) {
        throw toRequestError(error)
      }
    },
  }
}

const mockLog: AdminAuditEntryDto[] = []

/** Changes the sample accounts for the life of the page. */
function createMockAccessSource(): AccessSource {
  const find = (id: string) => {
    const user = MOCK_ADMIN_USERS.find((row) => row.id === id)
    if (!user) throw new AdminRequestError(404, 'User not found', 'NOT_FOUND')
    return user
  }
  const record = (
    entry: Pick<AdminAuditEntryDto, 'action' | 'target' | 'from' | 'to' | 'reason'>,
  ) => {
    mockLog.unshift({
      ...entry,
      id: crypto.randomUUID(),
      actor: null,
      createdAt: new Date().toISOString(),
    })
  }
  const who = ({ id, name, email }: (typeof MOCK_ADMIN_USERS)[number]) => ({ id, name, email })

  return {
    setRole: async (id, { role, reason }) => {
      const user = find(id)
      record({ action: 'role_changed', target: who(user), from: user.role, to: role, reason })
      user.role = role
    },
    grantPro: async (id, { interval, reason }) => {
      const user = find(id)
      const days = interval === 'year' ? 365 : 30
      const end = new Date(Date.now() + days * 86_400_000).toISOString()
      record({ action: 'pro_granted', target: who(user), from: null, to: end, reason })
      user.plan = 'pro'
    },
    revokePro: async (id, reason) => {
      const user = find(id)
      record({ action: 'pro_revoked', target: who(user), from: null, to: null, reason })
      user.plan = 'free'
    },
    auditLog: async (page, pageSize) => ({
      items: mockLog.slice((page - 1) * pageSize, page * pageSize),
      total: mockLog.length,
    }),
  }
}

export function getAccessSource(mode: ApiMode): AccessSource {
  return mode === 'live' ? createHttpAccessSource() : createMockAccessSource()
}

/**
 * API entrypoint — HTTP móng thẳng thắn (issue #29), giữ nguyên hợp đồng cũ.
 *
 * Thứ tự middleware (đọc từ trên xuống trong createServer):
 *   1. CORS allowlist       → match từ CORS_ORIGINS; OPTIONS preflight
 *   2. request log          → 1 dòng JSON, KHÔNG body/cookie/auth;
 *                             bỏ qua /health* (smoke spam)
 *   3. Better Auth          → raw body + response contract nguyên bản
 *   4. json body parse      → express.json() cho các API còn lại
 *   5. apiRoutes            → mount theo resolveMountPaths()
 *   6. 404 + error envelope → các lỗi không thuộc `/api/auth/*`
 *
 * Hai môi trường chạy cùng code (giữ từ #46, KHÔNG đổi):
 * - Docker/host (mặc định): router mount ở `/` — healthcheck & smoke probes
 *   gọi `/health`, `/health/db` như compose đã ghi.
 * - Vercel Services: public rewrite `/{api_path}` route tới service — service
 *   NHẬN path gốc (không strip), nên khi VERCEL set, router mount thêm ở
 *   `/api` song song (internal binding calls (SSR → api) không qua public
 *   rewrite, vẫn dùng path gốc).
 *
 * Không đăng ký signal handlers ở module-được-import: chỉ block
 * `import.meta.main` ký handler, tránh double-register trong bun tests
 * (issue #29 §D).
 */

import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDbHandle, type DatabaseHandle, EXPECTED_MIGRATION_WHENS } from '@marketplace/db'
import {
  adminComponentDetailResponseSchema,
  adminInstallStatsQuerySchema,
  adminInstallStatsResponseSchema,
  adminStatsResponseSchema,
  adminUsersListResponseSchema,
  checkoutRequestSchema,
  createPatRequestSchema,
  createPatResponseSchema,
  getAppInfo,
  listPatsResponseSchema,
  registryResponseSchema,
  revokePatResponseSchema,
} from '@marketplace/shared'
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node'
import { sql } from 'drizzle-orm'
import express from 'express'
import { z } from 'zod'
import { getAdminInstallStats } from './admin/install-stats'
import { getAdminStats, listAdminUsers } from './admin/queries'
import { configuredSocialProviderIds, createAuth } from './auth/config'
import {
  createDeviceAuthorization,
  decideDeviceAuthorization,
  deviceCodeRequestSchema,
  deviceTokenRequestSchema,
  deviceVerifyDecisionRequestSchema,
  deviceVerifyLookupQuerySchema,
  exchangeDeviceCodeForToken,
  lookupPendingDeviceAuthorization,
} from './auth/device'
import {
  createDeviceVerifyAttemptGuard,
  type DeviceVerifyAttemptGuardOptions,
} from './auth/device-guard'
import { requireAuth, requireRole } from './auth/guards'
import {
  authenticatePersonalAccessToken,
  createPersonalAccessToken,
  listPersonalAccessTokens,
  parseBearerToken,
  revokePersonalAccessToken,
} from './auth/pat'
import {
  insertComponent,
  listAdminComponents,
  setPublished,
  updateComponent,
} from './catalog/admin-queries'
import {
  parseAdminComponentsListRequest,
  parseAdminUsersListRequest,
  parseCreateComponentRequest,
  parseUpdateComponentRequest,
} from './catalog/admin-requests'
import { parseShadcnSlugMdParam, toComponentMarkdown, toLlmsTxt } from './catalog/llms-adapter'
import { toCatalogComponent } from './catalog/mapper'
import {
  getComponentAnyStatus,
  getComponentBySlug,
  getRegistryReleaseByVersion,
  incrementComponentInstallCount,
  listComponents,
} from './catalog/queries'
import {
  RegistryReleaseIntegrityError,
  readRegistryReleaseDependencies,
  readVerifiedRegistryRelease,
} from './catalog/registry'
import { resolveRegistryRoot } from './catalog/registry-root'
import { parseListRequest, parseRegistryVersionQuery, parseSlugParam } from './catalog/requests'
import {
  parseShadcnSlugJsonParam,
  toShadcnRegistryIndex,
  toShadcnRegistryItem,
} from './catalog/shadcn-adapter'
import { createChatHub } from './chat/hub'
import { createChatRouter } from './chat/routes'
import { attachChatWebSocket } from './chat/ws'
import { createCommunityRouter } from './community/routes'
import { type ApiEnv, applyDotEnvFile, parseApiEnv, resolveRootDotEnvPath } from './env'
import { ApiHttpError, errorHandler, notFoundHandler, sendError } from './errors'
import { createRedisHandle, type RedisHandle } from './infra/redis'
import {
  cancelMembership,
  checkoutMock,
  getMembership,
  hasActiveProSubscription,
  listPlans,
} from './membership/service'
import { createRateLimiter, type RateLimiterOptions, resolveClientIp } from './rate-limit'
import { getRequestId, REQUEST_ID_HEADER, resolveRequestId } from './request-id'

/** Mount paths computed per call so tests can vary the VERCEL env. */
export function resolveMountPaths(env = process.env.VERCEL): string[] {
  // `/api`: public rewrite ingress (docs/services/routing — the service sees
  // the original path, prefix NOT stripped). `/`: internal calls (service
  // binding / docker healthcheck) keep plain root paths. Outside Vercel
  // (Docker) chỉ `/` — compose healthchecks gọi `/health`, unchanged.
  return env ? ['/api', '/'] : ['/']
}

export interface ServerOptions {
  /** Inject env đã-parse (tests) — mặc định parse từ process.env. */
  env?: ApiEnv
  /**
   * Inject db handle (tests). Có key `db` trong options ⇒ dùng đúng giá trị đó
   * (kể cả undefined = ép "không có DB" ⇒ /health/db 503). Không có key ⇒
   * sinh từ DATABASE_URL trong env (nếu có).
   */
  db?: DatabaseHandle | undefined
  /** Root of the checked-in registry source tree (tests may inject a fixture). */
  registryRoot?: string
  /** Optional rate limiter overrides (used by tests). */
  rateLimit?: RateLimiterOptions
  /** Optional device verify lockout guard overrides (used by tests). */
  deviceVerifyGuard?: DeviceVerifyAttemptGuardOptions
  /** Optional Redis handle override (used by tests). */
  redis?: RedisHandle | undefined
  /** Optional clock override for deterministic tests. */
  now?: () => Date
}

export function createServer(options: ServerOptions = {}) {
  const now = options.now ?? (() => new Date())
  const env = options.env ?? parseApiEnv()
  const registryRoot =
    options.registryRoot ??
    resolveRegistryRoot({
      moduleUrl: import.meta.url,
      cwd: process.cwd(),
      argv1: process.argv[1],
      vercel: Boolean(process.env.VERCEL),
    })

  // postgres.js lazy-connect: tạo handle KHÔNG mở socket — socket mở ở truy
  // vấn đầu tiên (/health/db, endpoint #31...).
  const dbHandle =
    'db' in options
      ? options.db
      : env.DATABASE_URL
        ? createDbHandle(env.DATABASE_URL, {
            ...(env.DB_POOL_MAX !== undefined ? { max: env.DB_POOL_MAX } : {}),
            ...(env.DB_POOL_IDLE_TIMEOUT !== undefined
              ? { idleTimeout: env.DB_POOL_IDLE_TIMEOUT }
              : {}),
          })
        : undefined
  const redisHandle =
    'redis' in options
      ? options.redis
      : env.REDIS_URL
        ? createRedisHandle(env.REDIS_URL)
        : undefined
  const auth =
    dbHandle && env.BETTER_AUTH_SECRET && env.BETTER_AUTH_URL
      ? createAuth(dbHandle.db, env)
      : undefined

  const app = express()

  // Giảm bề mặt: không quảng cáo stack (x-powered-by).
  app.disable('x-powered-by')
  // Only trust the configured number of reverse-proxy hops (0/unset ignores X-Forwarded-For).
  if (env.TRUST_PROXY_HOPS !== undefined && env.TRUST_PROXY_HOPS > 0) {
    app.set('trust proxy', env.TRUST_PROXY_HOPS)
  }

  /* --- Request ID correlation (issue #307): set early so CORS/404/500 all carry it --- */
  app.use((req, res, next) => {
    const requestId = resolveRequestId(req.headers[REQUEST_ID_HEADER])
    res.locals.requestId = requestId
    res.setHeader('X-Request-Id', requestId)
    next()
  })

  /* --- CORS: allowlist exact-match; preflight; prod không bao giờ `*` --- */
  const allowedOrigins = env.CORS_ORIGINS ?? []
  app.use((req, res, next) => {
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin : ''
    const allowed = origin !== '' && allowedOrigins.includes(origin)

    // Vary: Origin luôn set — middleware cache biết mỗi response có ACAO tùy
    // origin (tránh cache nhầm ACAO của origin khác).
    res.setHeader('Vary', 'Origin')

    if (allowed) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Access-Control-Allow-Credentials', 'true')
      res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id')
    }

    if (req.method === 'OPTIONS') {
      if (!allowed) {
        // Origin lạ: không mở `*` — chặn bằng envelope chuẩn.
        sendError(res, {
          code: 'CORS_ORIGIN_NOT_ALLOWED',
          message: 'Origin not allowed',
          status: 403,
        })
        return
      }
      res.status(204)
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-Id')
      res.setHeader('Access-Control-Max-Age', '600')
      res.end()
      return
    }

    next()
  })

  /* --- Request log: 1 dòng JSON; KHÔNG body/cookie/authorization --- */
  app.use((req, res, next) => {
    const pathname = req.path
    if (!pathname.startsWith('/health')) {
      const started = performance.now()
      const requestId = getRequestId(res) ?? '-'
      const logPath = /^\/api\/auth(?:\/|$)/i.test(pathname) ? '/api/auth/[redacted]' : pathname
      res.on('finish', () => {
        console.log(
          `[api] ${requestId} ${req.method} ${logPath} ${res.statusCode} ${Math.round(performance.now() - started)}ms`,
        )
      })
    }
    next()
  })

  if (env.NODE_ENV !== 'test' || options.rateLimit) {
    app.use(
      createRateLimiter({ ...options.rateLimit, redis: options.rateLimit?.redis ?? redisHandle }),
    )
  }

  /* --- Better Auth owns its route contract and must receive the raw body --- */
  const unavailableAuthHandler: express.RequestHandler = (_req, res) => {
    sendError(res, {
      code: 'AUTH_UNAVAILABLE',
      message: 'Authentication is not configured',
      status: 503,
    })
  }
  const authHandler = auth ? toNodeHandler(auth) : unavailableAuthHandler
  app.all('/api/auth', authHandler)
  app.all('/api/auth/*splat', authHandler)
  app.get('/api/social-providers', (_req, res) => {
    res.status(200).json({ providers: configuredSocialProviderIds(env) })
  })

  // Better Auth consumes its own request stream, so the API JSON parser follows
  // the catch-all auth handler (Express 5 ordering requirement).
  app.use(express.json())

  /* --- Routes --- */
  const apiRouter = express.Router()

  // Health — dùng bởi Docker healthcheck & CI smoke test.
  // ADDITIVE so với contract cũ: thêm `db` boolean (orchestrator biết DB đã
  // cấu hình chưa) — các field cũ giữ nguyên loại/giá trị.
  apiRouter.get('/health', (_req, res) => {
    const info = getAppInfo()
    res.status(200).json({
      status: 'ok',
      service: 'api',
      app: info.name,
      version: info.version,
      db: dbHandle !== undefined,
      redis: redisHandle !== undefined,
      uptime: process.uptime(),
    })
  })

  // Health DB — ping PostgreSQL qua Drizzle. Chi tiết lỗi (host, credentials)
  // chỉ in VÀO LOG CHUNG 1 câu, không trả về client.
  apiRouter.get('/health/db', async (_req, res) => {
    if (!dbHandle) {
      res.status(503).json({ status: 'degraded', database: 'unconfigured' })
      return
    }
    try {
      await dbHandle.db.execute(sql`select 1`)
    } catch {
      console.error('[api] /health/db ping failed (details suppressed)')
      res.status(503).json({ status: 'degraded', database: 'unreachable' })
      return
    }

    // Issue #210: báo lệch journal Drizzle — không lộ host/URL.
    let migrationsPending = false
    try {
      const applied = await dbHandle.db.execute(
        sql`SELECT created_at FROM drizzle.__drizzle_migrations`,
      )
      const rows = Array.isArray(applied) ? applied : ((applied as { rows?: unknown[] }).rows ?? [])
      const appliedWhens = new Set(
        rows.map((row) => Number((row as { created_at: unknown }).created_at)),
      )
      migrationsPending = !EXPECTED_MIGRATION_WHENS.every((when) => appliedWhens.has(when))
    } catch {
      // Bảng migration chưa tồn tại hoặc không đọc được ⇒ coi như pending.
      migrationsPending = true
    }

    if (migrationsPending) {
      res.status(503).json({ status: 'degraded', database: 'migrations_pending' })
      return
    }
    res.status(200).json({ status: 'ok', database: 'connected' })
  })

  // Root — xác nhận skeleton đã boot (giữ nguyên contract cũ, trả message cũ).
  apiRouter.get('/', (_req, res) => {
    res.status(200).json({ message: 'Component Marketplace API — skeleton OK' })
  })

  /* --- Catalog read endpoints (issue #31) ------------------------------- */
  // Guard: dataset nằm trong Postgres — khi chưa cấu hình DATABASE_URL trả
  // 503 DATABASE_UNCONFIGURED (tính "degraded" của #29, bao giờ /health/db).
  const requireDb = () => {
    if (!dbHandle) {
      throw new ApiHttpError(503, 'DATABASE_UNCONFIGURED', 'Database is not configured')
    }
    return dbHandle
  }

  const PUBLIC_CATALOG_CACHE_CONTROL = 'public, s-maxage=60, stale-while-revalidate=300'

  // GET /components — list công khai; query: q, category, sort, page, pageSize
  // (định dạng + biên nằm trong `listRequestSchema` của shared, sai = 422).
  apiRouter.get('/components', async (req, res) => {
    const request = parseListRequest(req.query as unknown as Record<string, unknown>)
    const { rows, total } = await listComponents(requireDb(), request)
    res.setHeader('Cache-Control', PUBLIC_CATALOG_CACHE_CONTROL)
    res.status(200).json({
      items: rows.map(toCatalogComponent),
      page: request.page,
      pageSize: request.pageSize,
      total,
    })
  })

  // GET /components/:slug — chi tiết 1 component PUBLISHED; sai slug / không
  // tìm thấy / chưa publish đều 404 NOT_FOUND (không phân biệt để lộ state).
  apiRouter.get('/components/:slug', async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await getComponentBySlug(requireDb(), slug)
    if (!row) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }
    res.setHeader('Cache-Control', PUBLIC_CATALOG_CACHE_CONTROL)
    res.status(200).json({ item: toCatalogComponent(row) })
  })

  // GET /registry/:slug — cài source của bản version được pin (?version=x.y.z)
  const resolveVerifiedRelease = async (
    req: express.Request,
    slug: string,
    requestedVersion: string | undefined,
  ) => {
    const row = await getComponentBySlug(requireDb(), slug)
    if (!row) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }
    if (row.accessTier === 'pro') {
      const now = new Date()
      const bearerToken = parseBearerToken(req.headers.authorization)

      let callerUserId: string
      let callerRole: string
      if (bearerToken !== null) {
        const caller = await authenticatePersonalAccessToken(requireDb(), bearerToken, now)
        if (!caller) {
          throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Invalid or expired personal access token')
        }
        callerUserId = caller.userId
        callerRole = caller.role
      } else {
        const session = auth
          ? await auth.api.getSession({ headers: fromNodeHeaders(req.headers) }).catch(() => null)
          : null
        if (!session) {
          throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
        }
        callerUserId = session.user.id
        callerRole = session.user.role ?? 'user'
      }

      const allowed =
        callerRole === 'admin' ||
        (await hasActiveProSubscription(requireDb(), callerUserId, now, redisHandle))
      if (!allowed) {
        throw new ApiHttpError(403, 'MEMBERSHIP_REQUIRED', 'Active Pro membership is required')
      }
    }

    const targetVersion = requestedVersion ?? row.latestVersion
    const release = await getRegistryReleaseByVersion(requireDb(), row.id, targetVersion)
    if (!release) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component release not found')
    }

    try {
      const [verified, releaseDeps] = await Promise.all([
        readVerifiedRegistryRelease(registryRoot, row.slug, targetVersion, release.files),
        readRegistryReleaseDependencies(registryRoot, row.slug, targetVersion),
      ])
      return {
        row,
        targetVersion,
        verified,
        dependencies: releaseDeps.dependencies,
        registryDependencies: releaseDeps.registryDependencies,
      }
    } catch (error) {
      if (error instanceof RegistryReleaseIntegrityError) {
        throw new ApiHttpError(500, 'REGISTRY_RELEASE_INVALID', 'Component release is invalid')
      }
      throw error
    }
  }

  // GET /registry/:slug — cài source của bản version được pin (?version=x.y.z)
  // hoặc latestVersion mặc định. Pro bị từ chối trước khi filesystem được đọc;
  // draft không khác với component không tồn tại.
  apiRouter.get('/registry/:slug', async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const requestedVersion = parseRegistryVersionQuery(req.query)
    const { row, targetVersion, verified } = await resolveVerifiedRelease(
      req,
      slug,
      requestedVersion,
    )
    const response = registryResponseSchema.parse({
      item: {
        slug: row.slug,
        version: targetVersion,
        files: verified.files,
        checksums: verified.checksums,
      },
    })
    await incrementComponentInstallCount(requireDb(), row.id, 'registry')
    res.status(200).json(response)
  })

  // GET /llms.txt — AI-native registry index of published components.
  apiRouter.get('/llms.txt', async (req, res) => {
    const result = await listComponents(requireDb(), { page: 1, pageSize: 100, sort: 'name' })
    const host = req.get('host')
    const baseUrl = host
      ? `${req.protocol}://${host}`
      : (env.BETTER_AUTH_URL ?? 'https://luva-ui.dev')
    res.status(200).type('text/plain; charset=utf-8').send(toLlmsTxt(result.rows, baseUrl))
  })

  // GET /r/registry.json — shadcn-compatible registry index (published items only).
  apiRouter.get('/r/registry.json', async (_req, res) => {
    const result = await listComponents(requireDb(), { page: 1, pageSize: 100, sort: 'name' })
    res.status(200).json(toShadcnRegistryIndex(result.rows))
  })

  // GET /r/:slug.json & /r/:slug.md — shadcn registry item + AI-native markdown docs.
  apiRouter.get('/r/:slugFile', async (req, res) => {
    const rawParam = req.params.slugFile
    if (typeof rawParam === 'string' && rawParam.endsWith('.md')) {
      const slug = parseShadcnSlugMdParam(rawParam)
      const row = await getComponentBySlug(requireDb(), slug)
      if (!row) {
        throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
      }
      const host = req.get('host')
      const baseUrl = host
        ? `${req.protocol}://${host}`
        : (env.BETTER_AUTH_URL ?? 'https://luva-ui.dev')

      let files: Awaited<ReturnType<typeof readVerifiedRegistryRelease>>['files'] | undefined
      if (row.accessTier === 'free') {
        const release = await getRegistryReleaseByVersion(requireDb(), row.id, row.latestVersion)
        if (release) {
          files = await readVerifiedRegistryRelease(
            registryRoot,
            row.slug,
            row.latestVersion,
            release.files,
          )
            .then((verified) => verified.files)
            .catch(() => undefined)
        }
      }

      res
        .status(200)
        .type('text/markdown; charset=utf-8')
        .send(toComponentMarkdown({ row, baseUrl, files }))
      return
    }

    const slug = parseShadcnSlugJsonParam(rawParam)
    const requestedVersion = parseRegistryVersionQuery(req.query)
    const { row, targetVersion, verified, dependencies, registryDependencies } =
      await resolveVerifiedRelease(req, slug, requestedVersion)
    await incrementComponentInstallCount(requireDb(), row.id, 'shadcn')
    res.status(200).json(
      toShadcnRegistryItem({
        slug: row.slug,
        name: row.name,
        description: row.description,
        version: targetVersion,
        dependencies,
        registryDependencies,
        files: verified.files,
      }),
    )
  })

  /* --- Catalog admin write endpoints (issue #111) ------------------------
   * `adminGuard`: when auth isn't configured (missing DB/secret/url in this
   * environment), respond 503 AUTH_UNAVAILABLE same as the /api/auth/*
   * fallback — these routes can never run without a real session to check.
   */
  const adminGuard: express.RequestHandler[] = auth
    ? [requireAuth(auth), requireRole('admin')]
    : [
        (_req, res) => {
          sendError(res, {
            code: 'AUTH_UNAVAILABLE',
            message: 'Authentication is not configured',
            status: 503,
          })
        },
      ]

  apiRouter.get('/admin/components', ...adminGuard, async (req, res) => {
    const request = parseAdminComponentsListRequest(req.query as unknown as Record<string, unknown>)
    const { rows, total } = await listAdminComponents(requireDb(), request)
    res.status(200).json({
      items: rows,
      page: request.page,
      pageSize: request.pageSize,
      total,
    })
  })

  // GET /admin/components/:slug — chi tiết đầy đủ cho form sửa admin (gồm cả bản nháp).
  apiRouter.get('/admin/components/:slug', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await getComponentAnyStatus(requireDb(), slug)
    if (!row) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Component not found')
    }
    res
      .status(200)
      .json(adminComponentDetailResponseSchema.parse({ item: toCatalogComponent(row) }))
  })

  // GET /admin/stats — thống kê tổng quan cho trang quản trị.
  apiRouter.get('/admin/stats', ...adminGuard, async (_req, res) => {
    const stats = await getAdminStats(requireDb(), new Date())
    res.status(200).json(adminStatsResponseSchema.parse(stats))
  })

  // GET /admin/stats/installs — lượt cài theo giờ (today/yesterday) hoặc theo ngày (7d/30d) UTC.
  apiRouter.get('/admin/stats/installs', ...adminGuard, async (req, res) => {
    const parsed = adminInstallStatsQuerySchema.safeParse(req.query)
    if (!parsed.success) {
      throw new ApiHttpError(422, 'VALIDATION_QUERY', 'Invalid query parameters')
    }
    const stats = await getAdminInstallStats(requireDb(), parsed.data.range, new Date())
    res.status(200).json(adminInstallStatsResponseSchema.parse(stats))
  })

  // GET /admin/users — danh sách người dùng có phân trang, tìm theo email/tên, role, plan.
  apiRouter.get('/admin/users', ...adminGuard, async (req, res) => {
    const request = parseAdminUsersListRequest(req.query as unknown as Record<string, unknown>)
    const { rows, total } = await listAdminUsers(requireDb(), request, new Date())
    res.status(200).json(
      adminUsersListResponseSchema.parse({
        items: rows,
        page: request.page,
        pageSize: request.pageSize,
        total,
      }),
    )
  })

  // POST /admin/components — tạo draft; isPublished luôn false bất kể body.
  apiRouter.post('/admin/components', ...adminGuard, async (req, res) => {
    const body = parseCreateComponentRequest(req.body)
    const authorId = req.authSession?.user.id
    if (!authorId) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const row = await insertComponent(requireDb(), body, authorId)
    res.status(201).json({ item: toCatalogComponent(row) })
  })

  // PATCH /admin/components/:slug — sửa metadata; không đổi isPublished.
  apiRouter.patch('/admin/components/:slug', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const body = parseUpdateComponentRequest(req.body)
    const row = await updateComponent(requireDb(), slug, body)
    res.status(200).json({ item: toCatalogComponent(row) })
  })

  // POST /admin/components/:slug/publish | /unpublish — idempotent toggle.
  apiRouter.post('/admin/components/:slug/publish', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await setPublished(requireDb(), slug, true)
    res.status(200).json({ item: toCatalogComponent(row) })
  })

  apiRouter.post('/admin/components/:slug/unpublish', ...adminGuard, async (req, res) => {
    const slug = parseSlugParam(req.params.slug)
    const row = await setPublished(requireDb(), slug, false)
    res.status(200).json({ item: toCatalogComponent(row) })
  })

  /* --- Membership (issue #203) ---------------------------------------- */
  apiRouter.get('/plans', async (_req, res) => {
    res.status(200).json({ plans: listPlans() })
  })

  const membershipGuard: express.RequestHandler[] = auth
    ? [requireAuth(auth)]
    : [
        (_req, res) =>
          sendError(res, {
            code: 'AUTH_UNAVAILABLE',
            message: 'Authentication is not configured',
            status: 503,
          }),
      ]
  apiRouter.get('/me/membership', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const now = new Date()
    const membership = await getMembership(requireDb(), session.user.id, now, redisHandle)
    res.status(200).json(membership)
  })

  apiRouter.post('/membership/checkout', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    if (!env.MEMBERSHIP_MOCK_CHECKOUT_ENABLED) {
      throw new ApiHttpError(403, 'MOCK_CHECKOUT_DISABLED', 'Mock checkout is disabled')
    }
    const body = checkoutRequestSchema.parse(req.body ?? {})
    if (body.provider !== 'mock') {
      throw new ApiHttpError(400, 'INVALID_PROVIDER', 'Unsupported provider')
    }
    const now = new Date()
    try {
      const result = await checkoutMock(
        requireDb(),
        session.user.id,
        body.interval,
        now,
        redisHandle,
      )
      res.status(200).json(result)
    } catch (error) {
      if (error instanceof Error && error.message === 'INTERVAL_CHANGE_NOT_ALLOWED') {
        throw new ApiHttpError(
          409,
          'INTERVAL_CHANGE_NOT_ALLOWED',
          'Cannot change billing interval while subscription is active',
        )
      }
      throw error
    }
  })

  apiRouter.post('/membership/cancel', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const now = new Date()
    const result = await cancelMembership(requireDb(), session.user.id, now, redisHandle)
    if (!result) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'No active subscription')
    }
    res.status(200).json(result)
  })

  /* --- Personal Access Tokens for registry / CI (issue #318) ------------- */
  apiRouter.get('/me/tokens', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const items = await listPersonalAccessTokens(requireDb(), session.user.id)
    res.status(200).json(listPatsResponseSchema.parse({ items }))
  })

  apiRouter.post('/me/tokens', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const parsed = createPatRequestSchema.safeParse(req.body ?? {})
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => {
        const path = issue.path.length > 0 ? issue.path.map(String).join('.') : '(root)'
        return `${path}: ${issue.message}`
      })
      throw new ApiHttpError(422, 'VALIDATION_BODY', 'Invalid request body', details.slice(0, 10))
    }
    const created = await createPersonalAccessToken(
      requireDb(),
      session.user.id,
      parsed.data,
      new Date(),
    )
    res.status(201).json(createPatResponseSchema.parse(created))
  })

  apiRouter.delete('/me/tokens/:id', ...membershipGuard, async (req, res) => {
    const session = req.authSession
    if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
    const idParsed = z.string().uuid().safeParse(req.params.id)
    if (!idParsed.success) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Personal access token not found')
    }
    const item = await revokePersonalAccessToken(
      requireDb(),
      session.user.id,
      idParsed.data,
      new Date(),
    )
    if (!item) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Personal access token not found')
    }
    res.status(200).json(revokePatResponseSchema.parse({ item }))
  })

  /* --- OAuth 2.0 Device Authorization Flow for CLI Pro (issue #319, #358) -
   * Follows RFC 8628 semantics using PATs (#318) as issued access tokens.
   * `/device/token` accepts both `application/x-www-form-urlencoded` (RFC 8628)
   * and `application/json` (convenience for our first-party CLI).
   */
  const verificationBaseUrl = env.CORS_ORIGINS?.[0] ?? env.BETTER_AUTH_URL ?? 'https://luva-ui.dev'
  const noStoreDeviceHeaders: express.RequestHandler = (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Pragma', 'no-cache')
    next()
  }
  const deviceVerifyUserLimiter: express.RequestHandler =
    env.NODE_ENV !== 'test' || options.rateLimit
      ? createRateLimiter({
          now: () => now().getTime(),
          rules: {
            default: { bucket: 'device-verify-user', windowMs: 60_000, maxRequests: 10 },
            deviceVerify: { bucket: 'device-verify-user', windowMs: 60_000, maxRequests: 10 },
          },
        })
      : (_req, _res, next) => next()
  const deviceVerifyAttemptGuard = createDeviceVerifyAttemptGuard({
    now: () => now().getTime(),
    ...options.deviceVerifyGuard,
  })
  const sendVerifyLocked = (res: express.Response, retryAfterSeconds: number): void => {
    res.setHeader('Retry-After', String(retryAfterSeconds))
    sendError(res, {
      code: 'RATE_LIMITED',
      message: 'Too many failed verification attempts, please try again later',
      status: 429,
    })
  }
  const notFoundDeviceCodeError = () =>
    new ApiHttpError(404, 'NOT_FOUND', 'Device authorization code not found or expired')

  apiRouter.post('/device/code', noStoreDeviceHeaders, async (req, res) => {
    const parsed = deviceCodeRequestSchema.safeParse(req.body ?? {})
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => {
        const path = issue.path.length > 0 ? issue.path.map(String).join('.') : '(root)'
        return `${path}: ${issue.message}`
      })
      throw new ApiHttpError(422, 'VALIDATION_BODY', 'Invalid request body', details.slice(0, 10))
    }
    const response = await createDeviceAuthorization(
      requireDb(),
      {
        clientName: parsed.data.client_name,
        verificationBaseUrl,
      },
      now(),
    )
    res.status(200).json(response)
  })

  apiRouter.get(
    '/device/verify',
    noStoreDeviceHeaders,
    ...membershipGuard,
    deviceVerifyUserLimiter,
    async (req, res) => {
      const session = req.authSession
      if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
      const ip = resolveClientIp(req)
      const lock = deviceVerifyAttemptGuard.checkLocked({ userId: session.user.id, ip })
      if (lock.locked) {
        sendVerifyLocked(res, lock.retryAfterSeconds)
        return
      }

      const parsed = deviceVerifyLookupQuerySchema.safeParse(req.query)
      const metadata = parsed.success
        ? await lookupPendingDeviceAuthorization(requireDb(), parsed.data.user_code, now())
        : null
      if (!metadata) {
        const failed = deviceVerifyAttemptGuard.recordFailure({ userId: session.user.id, ip })
        if (failed.locked) {
          sendVerifyLocked(res, failed.retryAfterSeconds)
          return
        }
        throw notFoundDeviceCodeError()
      }
      res.status(200).json(metadata)
    },
  )

  apiRouter.post(
    '/device/verify',
    noStoreDeviceHeaders,
    ...membershipGuard,
    deviceVerifyUserLimiter,
    async (req, res) => {
      const session = req.authSession
      if (!session) throw new ApiHttpError(401, 'UNAUTHENTICATED', 'Authentication is required')
      const ip = resolveClientIp(req)
      const lock = deviceVerifyAttemptGuard.checkLocked({ userId: session.user.id, ip })
      if (lock.locked) {
        sendVerifyLocked(res, lock.retryAfterSeconds)
        return
      }

      const rawBody =
        req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {}
      if (rawBody.decision !== 'approve' && rawBody.decision !== 'deny') {
        throw new ApiHttpError(422, 'VALIDATION_BODY', 'Invalid request body', [
          'decision: Invalid option: expected one of "approve"|"deny"',
        ])
      }

      const parsed = deviceVerifyDecisionRequestSchema.safeParse(rawBody)
      const decided = parsed.success
        ? await decideDeviceAuthorization(
            requireDb(),
            session.user.id,
            parsed.data.user_code,
            parsed.data.decision,
            now(),
          )
        : null
      if (!decided) {
        const failed = deviceVerifyAttemptGuard.recordFailure({ userId: session.user.id, ip })
        if (failed.locked) {
          sendVerifyLocked(res, failed.retryAfterSeconds)
          return
        }
        throw notFoundDeviceCodeError()
      }
      deviceVerifyAttemptGuard.recordSuccess({ userId: session.user.id })
      res.status(200).json(decided)
    },
  )

  apiRouter.post(
    '/device/token',
    noStoreDeviceHeaders,
    express.urlencoded({ extended: false }),
    async (req, res) => {
      const parsed = deviceTokenRequestSchema.safeParse(req.body ?? {})
      if (!parsed.success) {
        res.status(400).json({
          error: 'invalid_request',
          error_description: 'Invalid device token request',
          code: 'INVALID_REQUEST',
          message: 'Invalid device token request',
          status: 400,
        })
        return
      }
      const result = await exchangeDeviceCodeForToken(requireDb(), parsed.data.device_code, now())
      if (!result.ok) {
        res.status(400).json({
          error: result.error,
          error_description: result.message,
          ...(result.interval !== undefined ? { interval: result.interval } : {}),
          code: result.code,
          message: result.message,
          status: 400,
        })
        return
      }
      res.status(200).json({
        access_token: result.access_token,
        token_type: result.token_type,
        expires_in: result.expires_in,
      })
    },
  )

  const chatHub = createChatHub()
  apiRouter.use(
    '/chat',
    createChatRouter({
      requireDb,
      auth,
      authGuard: membershipGuard,
      hub: chatHub,
      now,
      enableRateLimit: env.NODE_ENV !== 'test' || Boolean(options.rateLimit),
    }),
  )

  apiRouter.use(
    '/community',
    createCommunityRouter({
      requireDb,
      authGuard: membershipGuard,
      now,
      enableRateLimit: env.NODE_ENV !== 'test' || Boolean(options.rateLimit),
    }),
  )

  for (const mountPath of resolveMountPaths()) {
    app.use(mountPath, apiRouter)
  }

  /* --- 404 + error envelope: mọi path chưa match kết thúc tại hai hàm này --- */
  app.use(notFoundHandler)
  app.use(errorHandler)

  return {
    app,
    chatHub,
    attachChatWebSocket: (server: Parameters<typeof attachChatWebSocket>[0]) =>
      attachChatWebSocket(server, {
        hub: chatHub,
        getDb: () => dbHandle,
        allowedOrigins,
      }),
    /** Dùng bởi import.meta.main + tests; trả http.Server để shutdown(). */
    listen: () => {
      const server = app.listen(env.PORT)
      attachChatWebSocket(server, {
        hub: chatHub,
        getDb: () => dbHandle,
        allowedOrigins,
      })
      return server
    },
    dbHandle,
    redisHandle,
    auth,
    env,
  }
}

/**
 * Graceful shutdown (issue #29 §D): server.close() = ngừng nhận request mới +
 * drain request đang chạy; SAU ĐÓ mới `pool.end()` — không rớt connection khi
 * request chưa hoàn tất. Tests gọi trực tiếp; entrypoint nối vào signal.
 */
export async function shutdown(options: {
  server: { close: (callback?: () => void) => void }
  db?: DatabaseHandle | undefined
  redis?: RedisHandle | undefined
}): Promise<void> {
  await new Promise<void>((resolve) => {
    options.server.close(() => resolve())
  })
  if (options.db) {
    await options.db.close()
  }
  if (options.redis) {
    await options.redis.close()
  }
}

/* ------------------------------------------------------------------ */
/* Entrypoint thực thi thật (bun run src/index.ts, container CMD)        */
/* ------------------------------------------------------------------ */

/**
 * Dev-only fill từ repo root `.env` (issue #70): bun chỉ auto-load `.env`
 * theo cwd — `bun run --cwd apps/api` không bao giờ thấy root `.env` nên
 * dev ngoài Docker bị 503 DATABASE_UNCONFIGURED dù DB đang chạy.
 * Fill-ONLY + skip khi production (compose/Vercel inject env thật) và khi
 * test (bun test không đổi hành vi); file thiếu = im lặng.
 */
if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
  const apiDir = dirname(fileURLToPath(import.meta.url)) // src (dev) | dist (start)
  const filled = applyDotEnvFile(resolveRootDotEnvPath(apiDir))
  if (filled > 0) {
    console.log(`[api] dev env: filled ${filled} variable(s) from repo root .env (fill-only)`)
  }
}

const { app, listen, dbHandle, redisHandle, env } = createServer()

/** Vercel Express runtime entry — chỉ cung cấp app, không listen. */
export default app

if (import.meta.main) {
  let shuttingDown = false
  // Listen ĐÚNG MỘT lần ở đây — server dùng cho shutdown phải là server thật.
  const server = listen()
  console.log(`[api] listening on http://0.0.0.0:${env.PORT}`)

  const handleSignal = (signal: string) => {
    // Tín hiệu lần 2 trong lúc drain ⇒ thoát luôn (tránh chờ quá thời hạn
    // kill timeout của infra). SIGTERM/SIGINT chỉ ký MỘT handler, tại đây.
    if (shuttingDown) {
      process.exit(1)
    }
    shuttingDown = true
    console.log(`[api] ${signal} received — draining connections`)
    void shutdown({ server, db: dbHandle, redis: redisHandle }).then(() => {
      console.log('[api] shutdown complete (http + db pool + redis closed)')
      process.exit(0)
    })
  }

  // Handlers chỉ đăng ký ĐÚNG 1 lần, chỉ khi file được thực thi trực tiếp —
  // tests import module không chạm vào process handlers (#29 §D).
  process.on('SIGTERM', () => handleSignal('SIGTERM'))
  process.on('SIGINT', () => handleSignal('SIGINT'))
}

/**
 * @marketplace/db — schema Drizzle ORM (PostgreSQL).
 * Schema marketplace + Better Auth. Auth dùng lại users; session, account,
 * verification là các bảng riêng do Better Auth quản lý.
 */

import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const userRole = pgEnum('user_role', ['user', 'seller', 'admin'])
export const catalogCategory = pgEnum('catalog_category', ['animation', 'react-component', 'tool'])
export const componentAccessTier = pgEnum('component_access_tier', ['free', 'pro'])

export const membershipPlan = pgEnum('membership_plan', ['pro'])
export const membershipBillingInterval = pgEnum('membership_billing_interval', ['month', 'year'])
export const membershipStatus = pgEnum('membership_status', ['active', 'canceled', 'expired'])
export const deviceAuthorizationStatus = pgEnum('device_authorization_status', [
  'pending',
  'approved',
  'denied',
  'consumed',
])

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    // Keep canonical lowercase at the database boundary; the functional unique
    // index also protects uniqueness if a writer bypasses the trigger.
    email: text('email').notNull(),
    name: text('name').notNull(),
    // Các field lõi của Better Auth user model. emailVerified mặc định false.
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    // App-owned field: thêm vào auth config qua user.additionalFields (input: false)
    role: userRole('role').notNull().default('user'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    // The users_integrity_before_write trigger refreshes this on every update.
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('users_email_lower_unique').on(sql`lower(${table.email})`)],
)

export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
  },
  (table) => [
    uniqueIndex('sessions_token_unique').on(table.token),
    index('sessions_user_id_idx').on(table.userId),
  ],
)

export const accounts = pgTable(
  'accounts',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('accounts_user_id_idx').on(table.userId),
    uniqueIndex('accounts_provider_account_unique').on(table.providerId, table.accountId),
  ],
)

export const verifications = pgTable(
  'verifications',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('verifications_identifier_idx').on(table.identifier)],
)

export const components = pgTable(
  'components',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    description: text('description'),
    category: catalogCategory('category').notNull(),
    tags: varchar('tags', { length: 40 }).array().notNull().default([]),
    latestVersion: text('latest_version').notNull().default('0.0.0'),
    isPublished: boolean('is_published').notNull().default(false),
    // Catalog price in minor currency units; NULL means no price is configured.
    priceAmountMinor: integer('price_amount_minor'),
    priceCurrency: varchar('price_currency', { length: 3 }),
    requiresPaymentForUpdate: boolean('requires_payment_for_update').notNull().default(false),
    // Membership label. Independent of the legacy price columns.
    accessTier: componentAccessTier('access_tier').notNull().default('free'),
    installCount: integer('install_count').notNull().default(0),
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('components_slug_unique').on(table.slug),
    index('components_tags_gin_idx').using('gin', table.tags),
    check(
      'components_slug_format_check',
      sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(${table.slug}) <= 80`,
    ),
    check('components_name_length_check', sql`char_length(${table.name}) BETWEEN 1 AND 120`),
    check(
      'components_description_length_check',
      sql`${table.description} IS NULL OR char_length(${table.description}) <= 5000`,
    ),
    check(
      'components_tags_count_check',
      sql`cardinality(${table.tags}) <= 12 AND coalesce(array_ndims(${table.tags}), 0) <= 1 AND array_position(${table.tags}, '') IS NULL AND array_position(${table.tags}, NULL) IS NULL`,
    ),
    check(
      'components_latest_version_check',
      sql`${table.latestVersion} ~ '^[0-9]+\\.[0-9]+\\.[0-9]+$'`,
    ),
    check(
      'components_price_amount_check',
      sql`${table.priceAmountMinor} IS NULL OR ${table.priceAmountMinor} >= 0`,
    ),
    check(
      'components_price_currency_check',
      sql`${table.priceCurrency} IS NULL OR ${table.priceCurrency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      'components_price_pair_check',
      sql`(${table.priceAmountMinor} IS NULL) = (${table.priceCurrency} IS NULL)`,
    ),
    check(
      'components_paid_update_price_check',
      sql`NOT ${table.requiresPaymentForUpdate} OR ${table.priceAmountMinor} > 0`,
    ),
    check('components_install_count_check', sql`${table.installCount} >= 0`),
  ],
)

export const componentReleases = pgTable(
  'component_releases',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    componentId: uuid('component_id')
      .notNull()
      .references(() => components.id, { onDelete: 'cascade' }),
    version: text('version').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('component_releases_component_version_unique').on(table.componentId, table.version),
    check(
      'component_releases_version_format_check',
      sql`${table.version} ~ '^[0-9]+\\.[0-9]+\\.[0-9]+$'`,
    ),
  ],
)

export const componentReleaseFiles = pgTable(
  'component_release_files',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    releaseId: uuid('release_id')
      .notNull()
      .references(() => componentReleases.id, { onDelete: 'cascade' }),
    // Paths are relative to one versioned release directory, e.g. `src/index.tsx`.
    path: varchar('path', { length: 240 }).notNull(),
    checksumSha256: varchar('checksum_sha256', { length: 64 }).notNull(),
  },
  (table) => [
    uniqueIndex('component_release_files_release_path_unique').on(table.releaseId, table.path),
    check(
      'component_release_files_path_format_check',
      sql`${table.path} ~ '^[^/].*$' AND ${table.path} !~ '(^|/)\\.{1,2}(/|$)' AND ${table.path} !~ '(^|/)\\.' AND ${table.path} !~ '//|/$' AND position(chr(92) in ${table.path}) = 0 AND ${table.path} !~ '[[:cntrl:]<>:"|?*]'`,
    ),
    check(
      'component_release_files_checksum_sha256_check',
      sql`${table.checksumSha256} ~ '^[0-9a-f]{64}$'`,
    ),
  ],
)

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    plan: membershipPlan('plan').notNull().default('pro'),
    billingInterval: membershipBillingInterval('billing_interval').notNull(),
    status: membershipStatus('status').notNull().default('active'),
    currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }).notNull(),
    provider: text('provider').notNull().default('mock'),
    providerRef: text('provider_ref'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // Mỗi user tối đa một subscription chưa expired (active/canceled).
    uniqueIndex('subscriptions_user_active_unique')
      .on(table.userId)
      .where(sql`${table.status} IN ('active', 'canceled')`),
    uniqueIndex('subscriptions_provider_ref_unique').on(table.provider, table.providerRef),
    index('subscriptions_user_id_idx').on(table.userId),
    index('subscriptions_status_idx').on(table.status),
  ],
)

export const personalAccessTokens = pgTable(
  'personal_access_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 100 }).notNull(),
    tokenPrefix: varchar('token_prefix', { length: 16 }).notNull(),
    tokenHash: varchar('token_hash', { length: 64 }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('personal_access_tokens_token_hash_unique').on(table.tokenHash),
    index('personal_access_tokens_user_id_idx').on(table.userId),
    check('personal_access_tokens_token_hash_check', sql`${table.tokenHash} ~ '^[0-9a-f]{64}$'`),
  ],
)

export const deviceAuthorizationCodes = pgTable(
  'device_authorization_codes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    deviceCodeHash: varchar('device_code_hash', { length: 64 }).notNull(),
    userCode: varchar('user_code', { length: 8 }).notNull(),
    status: deviceAuthorizationStatus('status').notNull().default('pending'),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    clientName: varchar('client_name', { length: 80 }).notNull().default('luva-cli'),
    intervalSeconds: integer('interval_seconds').notNull().default(5),
    lastPolledAt: timestamp('last_polled_at', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    approvedAt: timestamp('approved_at', { withTimezone: true }),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('device_authorization_codes_device_code_hash_unique').on(table.deviceCodeHash),
    uniqueIndex('device_authorization_codes_user_code_unique').on(table.userCode),
    index('device_authorization_codes_expires_at_idx').on(table.expiresAt),
    index('device_authorization_codes_user_id_idx').on(table.userId),
    check('device_authorization_codes_hash_check', sql`${table.deviceCodeHash} ~ '^[0-9a-f]{64}$'`),
    check(
      'device_authorization_codes_user_code_check',
      sql`${table.userCode} ~ '^[BCDFGHJKLMNPQRSTVWXYZ23456789]{8}$'`,
    ),
    check(
      'device_authorization_codes_interval_check',
      sql`${table.intervalSeconds} >= 1 AND ${table.intervalSeconds} <= 60`,
    ),
  ],
)

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Component = typeof components.$inferSelect
export type NewComponent = typeof components.$inferInsert
export type ComponentRelease = typeof componentReleases.$inferSelect
export type NewComponentRelease = typeof componentReleases.$inferInsert
export type ComponentReleaseFile = typeof componentReleaseFiles.$inferSelect
export type NewComponentReleaseFile = typeof componentReleaseFiles.$inferInsert
export type Subscription = typeof subscriptions.$inferSelect
export type NewSubscription = typeof subscriptions.$inferInsert
export type PersonalAccessToken = typeof personalAccessTokens.$inferSelect
export type NewPersonalAccessToken = typeof personalAccessTokens.$inferInsert
export type DeviceAuthorizationCode = typeof deviceAuthorizationCodes.$inferSelect
export type NewDeviceAuthorizationCode = typeof deviceAuthorizationCodes.$inferInsert

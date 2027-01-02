/**
 * @marketplace/db — schema Drizzle ORM (PostgreSQL).
 * Schema marketplace + Better Auth. Auth dùng lại users; session, account,
 * verification là các bảng riêng do Better Auth quản lý.
 */

import { sql } from 'drizzle-orm'
import {
  bigint,
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const userRole = pgEnum('user_role', ['user', 'seller', 'admin', 'super_admin'])
export const catalogCategory = pgEnum('catalog_category', ['animation', 'react-component', 'tool'])
export const componentAccessTier = pgEnum('component_access_tier', ['free', 'pro'])
export const componentInstallSource = pgEnum('component_install_source', ['registry', 'shadcn'])

export const membershipPlan = pgEnum('membership_plan', ['pro'])
export const membershipBillingInterval = pgEnum('membership_billing_interval', ['month', 'year'])
export const membershipStatus = pgEnum('membership_status', ['active', 'canceled', 'expired'])
export const deviceAuthorizationStatus = pgEnum('device_authorization_status', [
  'pending',
  'approved',
  'denied',
  'consumed',
])
export const forumThreadType = pgEnum('forum_thread_type', [
  'question',
  'showcase',
  'idea',
  'feedback',
  'announcement',
])
export const forumReactionKind = pgEnum('forum_reaction_kind', [
  'like',
  'love',
  'care',
  'haha',
  'wow',
  'sad',
  'angry',
])
export const forumIdeaStatus = pgEnum('forum_idea_status', [
  'planned',
  'in_progress',
  'released',
  'rejected',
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
    isDeprecated: boolean('is_deprecated').notNull().default(false),
    deprecationMessage: text('deprecation_message'),
    installCount: integer('install_count').notNull().default(0),
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('components_slug_unique').on(table.slug),
    index('components_tags_gin_idx').using('gin', table.tags),
    index('components_admin_list_idx').on(
      table.isPublished,
      table.category,
      table.accessTier,
      table.createdAt.desc(),
      table.slug.asc(),
    ),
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
    check(
      'components_deprecation_message_length_check',
      sql`${table.deprecationMessage} IS NULL OR char_length(${table.deprecationMessage}) BETWEEN 1 AND 500`,
    ),
    check(
      'components_deprecation_consistency_check',
      sql`${table.isDeprecated} OR ${table.deprecationMessage} IS NULL`,
    ),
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
    changelog: text('changelog'),
    isBreaking: boolean('is_breaking').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('component_releases_component_version_unique').on(table.componentId, table.version),
    check(
      'component_releases_version_format_check',
      sql`${table.version} ~ '^[0-9]+\\.[0-9]+\\.[0-9]+$'`,
    ),
    check(
      'component_releases_changelog_length_check',
      sql`${table.changelog} IS NULL OR char_length(${table.changelog}) <= 5000`,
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

export const componentInstallHourly = pgTable(
  'component_install_hourly',
  {
    componentId: uuid('component_id')
      .notNull()
      .references(() => components.id, { onDelete: 'cascade' }),
    // Always truncated to the start of the UTC hour.
    bucketHour: timestamp('bucket_hour', { withTimezone: true }).notNull(),
    source: componentInstallSource('source').notNull().default('shadcn'),
    count: integer('count').notNull().default(1),
  },
  (table) => [
    primaryKey({ columns: [table.componentId, table.bucketHour, table.source] }),
    index('component_install_hourly_bucket_idx').on(table.bucketHour),
    check('component_install_hourly_count_check', sql`${table.count} >= 1`),
  ],
)

/**
 * Who installed what on a UTC day, kept only for the running month. The key is
 * an HMAC that changes every month; no IP address or account id is stored.
 */
export const componentInstallers = pgTable(
  'component_installers',
  {
    day: date('day').notNull(),
    componentId: uuid('component_id')
      .notNull()
      .references(() => components.id, { onDelete: 'cascade' }),
    installerKey: varchar('installer_key', { length: 64 }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.day, table.componentId, table.installerKey] }),
    check('component_installers_key_check', sql`${table.installerKey} ~ '^[0-9a-f]{64}$'`),
  ],
)

/** Distinct installers per closed UTC month, written when its keys are deleted. */
export const installerMonthlyTotals = pgTable('installer_monthly_totals', {
  month: date('month').primaryKey(),
  installers: integer('installers').notNull(),
})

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

export const forumCategories = pgTable(
  'forum_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 40 }).notNull(),
    name: varchar('name', { length: 80 }).notNull(),
    description: varchar('description', { length: 240 }).notNull().default(''),
    defaultThreadType: forumThreadType('default_thread_type').notNull(),
    modOnly: boolean('mod_only').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('forum_categories_slug_unique').on(table.slug)],
)

export const forumThreads = pgTable(
  'forum_threads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 120 }).notNull(),
    title: varchar('title', { length: 160 }).notNull(),
    body: text('body').notNull(),
    excerpt: varchar('excerpt', { length: 240 }).notNull(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => forumCategories.id, { onDelete: 'restrict' }),
    threadType: forumThreadType('thread_type').notNull(),
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
    componentId: uuid('component_id').references(() => components.id, { onDelete: 'set null' }),
    tags: varchar('tags', { length: 32 }).array().notNull().default(sql`'{}'::varchar[]`),
    ideaStatus: forumIdeaStatus('idea_status'),
    releasedComponentSlug: varchar('released_component_slug', { length: 80 }),
    acceptedReplyId: uuid('accepted_reply_id'),
    isLocked: boolean('is_locked').notNull().default(false),
    isPinned: boolean('is_pinned').notNull().default(false),
    isDeleted: boolean('is_deleted').notNull().default(false),
    replyCount: integer('reply_count').notNull().default(0),
    upvoteCount: integer('upvote_count').notNull().default(0),
    lastActivityAt: timestamp('last_activity_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('forum_threads_slug_unique').on(table.slug),
    index('forum_threads_category_active_idx').on(
      table.categoryId,
      table.isPinned.desc(),
      table.lastActivityAt.desc(),
      table.id.desc(),
    ),
    index('forum_threads_category_newest_idx').on(
      table.categoryId,
      table.isPinned.desc(),
      table.createdAt.desc(),
      table.id.desc(),
    ),
    index('forum_threads_category_top_idx').on(
      table.categoryId,
      table.isPinned.desc(),
      table.upvoteCount.desc(),
      table.id.desc(),
    ),
    index('forum_threads_component_active_idx').on(
      table.componentId,
      table.lastActivityAt.desc(),
      table.id.desc(),
    ),
    check(
      'forum_threads_idea_status_type_check',
      sql`${table.ideaStatus} IS NULL OR ${table.threadType} = 'idea'`,
    ),
    check(
      'forum_threads_accepted_reply_type_check',
      sql`${table.acceptedReplyId} IS NULL OR ${table.threadType} = 'question'`,
    ),
    check(
      'forum_threads_counts_check',
      sql`${table.replyCount} >= 0 AND ${table.upvoteCount} >= 0`,
    ),
    check(
      'forum_threads_tags_count_check',
      sql`array_length(${table.tags}, 1) IS NULL OR array_length(${table.tags}, 1) <= 8`,
    ),
  ],
)

export const forumReplies = pgTable(
  'forum_replies',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    threadId: uuid('thread_id')
      .notNull()
      .references(() => forumThreads.id, { onDelete: 'cascade' }),
    parentReplyId: uuid('parent_reply_id'),
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
    body: text('body').notNull(),
    depth: integer('depth').notNull().default(0),
    isDeleted: boolean('is_deleted').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('forum_replies_thread_id_id_unique').on(table.threadId, table.id),
    foreignKey({
      columns: [table.threadId, table.parentReplyId],
      foreignColumns: [table.threadId, table.id],
      name: 'forum_replies_parent_same_thread_fk',
    }).onDelete('restrict'),
    index('forum_replies_thread_created_idx').on(table.threadId, table.createdAt, table.id),
    check('forum_replies_depth_check', sql`${table.depth} >= 0 AND ${table.depth} <= 4`),
    check('forum_replies_tombstone_body_check', sql`NOT ${table.isDeleted} OR ${table.body} = ''`),
  ],
)

export const forumReactions = pgTable(
  'forum_reactions',
  {
    threadId: uuid('thread_id')
      .notNull()
      .references(() => forumThreads.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    kind: forumReactionKind('kind').notNull().default('like'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.threadId, table.userId] })],
)

export const chatChannels = pgTable(
  'chat_channels',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 40 }).notNull(),
    displayName: varchar('display_name', { length: 80 }).notNull(),
    description: varchar('description', { length: 240 }).notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    lastSeq: bigint('last_seq', { mode: 'bigint' }).notNull().default(sql`0`),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('chat_channels_slug_unique').on(table.slug),
    check('chat_channels_last_seq_check', sql`${table.lastSeq} >= 0`),
  ],
)

export const chatMessages = pgTable(
  'chat_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    channelId: uuid('channel_id')
      .notNull()
      .references(() => chatChannels.id, { onDelete: 'cascade' }),
    seq: bigint('seq', { mode: 'bigint' }).notNull(),
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
    body: text('body').notNull(),
    clientMessageId: varchar('client_message_id', { length: 64 }),
    linkedThreadId: uuid('linked_thread_id').references(() => forumThreads.id, {
      onDelete: 'set null',
    }),
    linkedComponentSlug: varchar('linked_component_slug', { length: 80 }),
    isDeleted: boolean('is_deleted').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('chat_messages_channel_seq_unique').on(table.channelId, table.seq),
    uniqueIndex('chat_messages_channel_author_client_msg_unique').on(
      table.channelId,
      table.authorId,
      table.clientMessageId,
    ),
    check('chat_messages_seq_check', sql`${table.seq} >= 1`),
    check('chat_messages_tombstone_body_check', sql`NOT ${table.isDeleted} OR ${table.body} = ''`),
  ],
)

/**
 * Pictures on posts, replies and chat messages (issue #439). An upload starts on its own
 * and is tied to one of the three when that is published; the bytes live in the media bucket.
 */
export const communityAttachments = pgTable(
  'community_attachments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ownerId: uuid('owner_id').references(() => users.id, { onDelete: 'set null' }),
    storageKey: varchar('storage_key', { length: 120 }).notNull(),
    mimeType: varchar('mime_type', { length: 40 }).notNull(),
    width: integer('width').notNull(),
    height: integer('height').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    threadId: uuid('thread_id').references(() => forumThreads.id, { onDelete: 'cascade' }),
    replyId: uuid('reply_id').references(() => forumReplies.id, { onDelete: 'cascade' }),
    messageId: uuid('message_id').references(() => chatMessages.id, { onDelete: 'cascade' }),
    position: integer('position').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('community_attachments_storage_key_unique').on(table.storageKey),
    index('community_attachments_thread_idx').on(table.threadId, table.position),
    index('community_attachments_reply_idx').on(table.replyId, table.position),
    index('community_attachments_message_idx').on(table.messageId, table.position),
    index('community_attachments_owner_created_idx').on(table.ownerId, table.createdAt),
    check(
      'community_attachments_one_parent_check',
      sql`num_nonnulls(${table.threadId}, ${table.replyId}, ${table.messageId}) <= 1`,
    ),
    check(
      'community_attachments_size_check',
      sql`${table.width} > 0 AND ${table.height} > 0 AND ${table.sizeBytes} > 0`,
    ),
  ],
)

export const chatReadStates = pgTable(
  'chat_read_states',
  {
    channelId: uuid('channel_id')
      .notNull()
      .references(() => chatChannels.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lastReadSeq: bigint('last_read_seq', { mode: 'bigint' }).notNull().default(sql`0`),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.channelId, table.userId] }),
    check('chat_read_states_last_read_seq_check', sql`${table.lastReadSeq} >= 0`),
  ],
)

export const userFavoriteComponents = pgTable(
  'user_favorite_components',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    componentSlug: text('component_slug')
      .notNull()
      .references(() => components.slug, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.componentSlug] }),
    index('user_favorite_components_slug_idx').on(table.componentSlug),
  ],
)

export const userJoinedComponents = pgTable(
  'user_joined_components',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    componentSlug: text('component_slug')
      .notNull()
      .references(() => components.slug, { onDelete: 'cascade' }),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.componentSlug] }),
    index('user_joined_components_slug_idx').on(table.componentSlug),
  ],
)

export const userNotificationType = pgEnum('user_notification_type', [
  'thread_reply',
  'reply_accepted',
])

export const userNotifications = pgTable(
  'user_notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: userNotificationType('type').notNull(),
    threadId: uuid('thread_id').notNull(),
    replyId: uuid('reply_id').notNull(),
    actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.threadId, table.replyId],
      foreignColumns: [forumReplies.threadId, forumReplies.id],
      name: 'user_notifications_reply_same_thread_fk',
    }).onDelete('cascade'),
    unique('user_notifications_event_unique').on(table.replyId, table.type, table.userId),
    index('user_notifications_user_read_created_idx').on(
      table.userId,
      table.readAt,
      table.createdAt.desc(),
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
export type ComponentInstallHourly = typeof componentInstallHourly.$inferSelect
export type NewComponentInstallHourly = typeof componentInstallHourly.$inferInsert
export type Subscription = typeof subscriptions.$inferSelect
export type NewSubscription = typeof subscriptions.$inferInsert
export type PersonalAccessToken = typeof personalAccessTokens.$inferSelect
export type NewPersonalAccessToken = typeof personalAccessTokens.$inferInsert
export type DeviceAuthorizationCode = typeof deviceAuthorizationCodes.$inferSelect
export type NewDeviceAuthorizationCode = typeof deviceAuthorizationCodes.$inferInsert
export type ForumCategory = typeof forumCategories.$inferSelect
export type NewForumCategory = typeof forumCategories.$inferInsert
export type ForumThread = typeof forumThreads.$inferSelect
export type NewForumThread = typeof forumThreads.$inferInsert
export type ForumReply = typeof forumReplies.$inferSelect
export type NewForumReply = typeof forumReplies.$inferInsert
export type ForumReaction = typeof forumReactions.$inferSelect
export type NewForumReaction = typeof forumReactions.$inferInsert
export type ChatChannel = typeof chatChannels.$inferSelect
export type NewChatChannel = typeof chatChannels.$inferInsert
export type ChatMessage = typeof chatMessages.$inferSelect
export type NewChatMessage = typeof chatMessages.$inferInsert
export type ChatReadState = typeof chatReadStates.$inferSelect
export type NewChatReadState = typeof chatReadStates.$inferInsert
export type UserFavoriteComponent = typeof userFavoriteComponents.$inferSelect
export type NewUserFavoriteComponent = typeof userFavoriteComponents.$inferInsert
export type UserJoinedComponent = typeof userJoinedComponents.$inferSelect
export type NewUserJoinedComponent = typeof userJoinedComponents.$inferInsert
export type UserNotification = typeof userNotifications.$inferSelect
export type NewUserNotification = typeof userNotifications.$inferInsert
export * from './schema-audit'

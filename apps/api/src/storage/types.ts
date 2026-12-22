/**
 * Minimal object storage port (issue #431).
 *
 * Adapters handle only raw byte persistence and normalize "not found" to `null`.
 * Business-layer guards (SHA-256 verification, size limits, Pro entitlements,
 * content-type sniffing) stay above this port so local and S3 backends enforce
 * identical security invariants.
 */

export interface PutObjectOptions {
  contentType?: string
  cacheControl?: string
}

export interface ObjectStorage {
  getObject(bucket: string, key: string): Promise<Uint8Array | null>
  putObject(
    bucket: string,
    key: string,
    body: Uint8Array,
    options?: PutObjectOptions,
  ): Promise<void>
  deleteObject(bucket: string, key: string): Promise<void>
}

export class InvalidStorageKeyError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidStorageKeyError'
  }
}

const BUCKET_NAME_REGEX = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/

function hasControlChar(value: string): boolean {
  for (const ch of value) {
    const code = ch.codePointAt(0)
    if (code !== undefined && (code < 0x20 || code === 0x7f)) {
      return true
    }
  }
  return false
}

/** Validates a bucket name (S3-compatible DNS label rules, no path separators). */
export function assertValidBucketName(bucket: string): void {
  if (!BUCKET_NAME_REGEX.test(bucket) || bucket.includes('..') || hasControlChar(bucket)) {
    throw new InvalidStorageKeyError('Invalid storage bucket name')
  }
}

/** Validates an object key against traversal, empty segments, backslashes, and control chars. */
export function assertValidObjectKey(key: string): string[] {
  if (
    key.length === 0 ||
    key.length > 512 ||
    key.startsWith('/') ||
    key.endsWith('/') ||
    key.includes('\\') ||
    key.includes('//') ||
    hasControlChar(key)
  ) {
    throw new InvalidStorageKeyError('Invalid storage object key')
  }

  const segments = key.split('/')
  for (const segment of segments) {
    if (segment.length === 0 || segment === '.' || segment === '..') {
      throw new InvalidStorageKeyError('Invalid storage object key')
    }
  }
  return segments
}

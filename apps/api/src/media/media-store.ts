/**
 * Where uploaded photos live and the public link of each one. The links point at
 * `MEDIA_PUBLIC_BASE_URL` when the bucket has a public address, otherwise at the
 * `/media` route of this API, so a private bucket is enough.
 */
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ApiEnv } from '../env'
import { LocalFsObjectStorage } from '../storage/local-fs'
import { S3ObjectStorage } from '../storage/s3'
import type { ObjectStorage } from '../storage/types'

export interface MediaStore {
  storage: ObjectStorage
  bucket: string
  /** without a slash at the end */
  publicBaseUrl: string
}

export function mediaUrl(store: MediaStore, key: string): string {
  return `${store.publicBaseUrl}/${key}`
}

/** The key behind a link made by `mediaUrl`, or null for any other link. */
export function mediaKey(store: MediaStore, url: string | null): string | null {
  const prefix = `${store.publicBaseUrl}/`
  return url?.startsWith(prefix) ? url.slice(prefix.length) : null
}

/** Undefined when there is nowhere safe to keep a photo; uploads then answer 503. */
export function createMediaStore(env: ApiEnv, mountPath: string): MediaStore | undefined {
  const base =
    env.MEDIA_PUBLIC_BASE_URL ??
    (env.BETTER_AUTH_URL
      ? `${new URL(env.BETTER_AUTH_URL).origin}${mountPath.replace(/\/$/, '')}/media`
      : undefined)
  if (!base) return undefined
  const publicBaseUrl = base.replace(/\/+$/, '')

  if (env.STORAGE_MODE === 's3') {
    const { S3_ENDPOINT, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET_MEDIA } = env
    if (!S3_ENDPOINT || !S3_REGION || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return undefined
    if (!S3_BUCKET_MEDIA) return undefined
    const storage = S3ObjectStorage.fromConfig({
      endpoint: S3_ENDPOINT,
      region: S3_REGION,
      accessKeyId: S3_ACCESS_KEY_ID,
      secretAccessKey: S3_SECRET_ACCESS_KEY,
      forcePathStyle: env.S3_FORCE_PATH_STYLE,
    })
    return { storage, bucket: S3_BUCKET_MEDIA, publicBaseUrl }
  }

  /* a production host drops its local files on the next deploy */
  if (env.NODE_ENV === 'production') return undefined
  const storage = new LocalFsObjectStorage(join(tmpdir(), 'component-marketplace-storage'))
  return { storage, bucket: 'media', publicBaseUrl }
}

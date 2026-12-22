import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import {
  assertValidBucketName,
  assertValidObjectKey,
  type ObjectStorage,
  type PutObjectOptions,
} from './types'

export interface S3CommandExecutor {
  send(command: unknown): Promise<unknown>
}

export interface S3ObjectStorageConfig {
  endpoint: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  forcePathStyle?: boolean
}

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const record = error as {
    name?: unknown
    Code?: unknown
    $metadata?: { httpStatusCode?: unknown }
  }
  return (
    record.name === 'NoSuchKey' ||
    record.name === 'NotFound' ||
    record.Code === 'NoSuchKey' ||
    record.$metadata?.httpStatusCode === 404
  )
}

async function bodyToUint8Array(body: unknown): Promise<Uint8Array> {
  if (!body) return new Uint8Array()
  if (body instanceof Uint8Array) return body
  const stream = body as { transformToByteArray?: () => Promise<Uint8Array> }
  if (typeof stream.transformToByteArray === 'function') {
    return stream.transformToByteArray()
  }
  throw new Error('Unsupported S3 response body type')
}

/**
 * S3-compatible `ObjectStorage` adapter (works with Cloudflare R2, RustFS, and AWS S3).
 */
export class S3ObjectStorage implements ObjectStorage {
  private readonly client: S3CommandExecutor

  constructor(client: S3CommandExecutor) {
    this.client = client
  }

  static fromConfig(config: S3ObjectStorageConfig): S3ObjectStorage {
    const client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: config.forcePathStyle ?? false,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    })
    return new S3ObjectStorage(client as unknown as S3CommandExecutor)
  }

  async getObject(bucket: string, key: string): Promise<Uint8Array | null> {
    assertValidBucketName(bucket)
    assertValidObjectKey(key)
    try {
      const result = (await this.client.send(
        new GetObjectCommand({ Bucket: bucket, Key: key }),
      )) as { Body?: unknown }
      if (result.Body === undefined) return null
      return await bodyToUint8Array(result.Body)
    } catch (error) {
      if (isNotFoundError(error)) {
        return null
      }
      throw error
    }
  }

  async putObject(
    bucket: string,
    key: string,
    body: Uint8Array,
    options?: PutObjectOptions,
  ): Promise<void> {
    assertValidBucketName(bucket)
    assertValidObjectKey(key)
    await this.client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ...(options?.contentType ? { ContentType: options.contentType } : {}),
        ...(options?.cacheControl ? { CacheControl: options.cacheControl } : {}),
      }),
    )
  }

  async deleteObject(bucket: string, key: string): Promise<void> {
    assertValidBucketName(bucket)
    assertValidObjectKey(key)
    await this.client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
  }
}

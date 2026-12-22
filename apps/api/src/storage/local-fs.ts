import { lstat, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import {
  assertValidBucketName,
  assertValidObjectKey,
  InvalidStorageKeyError,
  type ObjectStorage,
  type PutObjectOptions,
} from './types'

/**
 * Local filesystem adapter for `ObjectStorage` (development, unit tests, CI).
 * Enforces path containment and rejects symlinks before reading/writing bytes.
 */
export class LocalFsObjectStorage implements ObjectStorage {
  private readonly rootDir: string

  constructor(rootDir: string) {
    this.rootDir = resolve(rootDir)
  }

  private resolveTarget(bucket: string, key: string): string {
    assertValidBucketName(bucket)
    const segments = assertValidObjectKey(key)
    const bucketDir = resolve(this.rootDir, bucket)
    const target = resolve(bucketDir, ...segments)
    if (
      !bucketDir.startsWith(`${this.rootDir}${sep}`) ||
      !target.startsWith(`${bucketDir}${sep}`)
    ) {
      throw new InvalidStorageKeyError('Resolved storage path escapes root directory')
    }
    return target
  }

  async getObject(bucket: string, key: string): Promise<Uint8Array | null> {
    const target = this.resolveTarget(bucket, key)
    try {
      const metadata = await lstat(target)
      if (metadata.isSymbolicLink() || !metadata.isFile()) {
        throw new InvalidStorageKeyError('Storage target must be a regular file')
      }
      const bytes = await readFile(target)
      return new Uint8Array(bytes)
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
        return null
      }
      throw error
    }
  }

  async putObject(
    bucket: string,
    key: string,
    body: Uint8Array,
    _options?: PutObjectOptions,
  ): Promise<void> {
    const target = this.resolveTarget(bucket, key)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, body)
  }

  async deleteObject(bucket: string, key: string): Promise<void> {
    const target = this.resolveTarget(bucket, key)
    try {
      const metadata = await lstat(target)
      if (metadata.isSymbolicLink()) {
        throw new InvalidStorageKeyError('Storage target must not be a symlink')
      }
      await rm(target, { force: true })
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
        return
      }
      throw error
    }
  }
}

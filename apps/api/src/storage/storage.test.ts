import { afterEach, describe, expect, test } from 'bun:test'
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import { LocalFsObjectStorage } from './local-fs'
import { S3ObjectStorage } from './s3'
import { assertValidBucketName, assertValidObjectKey, InvalidStorageKeyError } from './types'

let tempRoot: string | undefined

afterEach(async () => {
  if (tempRoot) {
    await rm(tempRoot, { recursive: true, force: true })
    tempRoot = undefined
  }
})

describe('storage bucket and key validation', () => {
  test('accepts valid S3-compatible bucket names and object keys', () => {
    expect(() => assertValidBucketName('luva-media')).not.toThrow()
    expect(() => assertValidBucketName('luva-registry-private')).not.toThrow()
    expect(assertValidObjectKey('avatars/user-1/pic.webp')).toEqual([
      'avatars',
      'user-1',
      'pic.webp',
    ])
  })

  test('rejects unsafe bucket names and traversal/control-char keys', () => {
    for (const badBucket of ['', 'A', '../etc', 'bad_bucket', 'a..b']) {
      expect(() => assertValidBucketName(badBucket)).toThrow(InvalidStorageKeyError)
    }
    for (const badKey of [
      '',
      '/leading/slash.txt',
      'trailing/slash/',
      'a/../b.txt',
      'a/./b.txt',
      'a//b.txt',
      'a\\b.txt',
      'bad\u0000key.txt',
    ]) {
      expect(() => assertValidObjectKey(badKey)).toThrow(InvalidStorageKeyError)
    }
  })
})

describe('LocalFsObjectStorage', () => {
  test('puts, gets, returns null when missing, and deletes objects', async () => {
    tempRoot = await mkdtemp(join(tmpdir(), 'luva-storage-'))
    const storage = new LocalFsObjectStorage(tempRoot)
    const bytes = new TextEncoder().encode('hello-storage')

    expect(await storage.getObject('luva-media', 'avatars/u1/a.webp')).toBeNull()
    await storage.putObject('luva-media', 'avatars/u1/a.webp', bytes)

    const loaded = await storage.getObject('luva-media', 'avatars/u1/a.webp')
    expect(loaded).not.toBeNull()
    expect(new TextDecoder().decode(loaded as Uint8Array)).toBe('hello-storage')

    await storage.deleteObject('luva-media', 'avatars/u1/a.webp')
    expect(await storage.getObject('luva-media', 'avatars/u1/a.webp')).toBeNull()
    // Deleting a missing object is a safe no-op.
    await expect(storage.deleteObject('luva-media', 'avatars/u1/a.webp')).resolves.toBeUndefined()
  })

  test('rejects symlinks', async () => {
    tempRoot = await mkdtemp(join(tmpdir(), 'luva-storage-'))
    const outside = join(tempRoot, 'secret.txt')
    await writeFile(outside, 'top-secret')
    const storage = new LocalFsObjectStorage(tempRoot)
    await storage.putObject('luva-media', 'placeholder.txt', new Uint8Array([1]))
    await symlink(outside, join(tempRoot, 'luva-media', 'linked.txt'))

    await expect(storage.getObject('luva-media', 'linked.txt')).rejects.toBeInstanceOf(
      InvalidStorageKeyError,
    )
    await expect(storage.deleteObject('luva-media', 'linked.txt')).rejects.toBeInstanceOf(
      InvalidStorageKeyError,
    )
  })
})

describe('S3ObjectStorage', () => {
  test('maps get/put/delete commands and normalizes NoSuchKey to null', async () => {
    const sent: unknown[] = []
    const storage = new S3ObjectStorage({
      send: async (command) => {
        sent.push(command)
        if (command instanceof GetObjectCommand) {
          if (command.input.Key === 'missing.webp') {
            const err = new Error('No such key')
            err.name = 'NoSuchKey'
            throw err
          }
          return {
            Body: {
              transformToByteArray: async () => new TextEncoder().encode('s3-bytes'),
            },
          }
        }
        return {}
      },
    })

    expect(await storage.getObject('luva-media', 'missing.webp')).toBeNull()

    const got = await storage.getObject('luva-media', 'avatars/u1/a.webp')
    expect(new TextDecoder().decode(got as Uint8Array)).toBe('s3-bytes')

    const payload = new Uint8Array([1, 2, 3])
    await storage.putObject('luva-media', 'avatars/u1/b.webp', payload, {
      contentType: 'image/webp',
      cacheControl: 'public, max-age=31536000, immutable',
    })
    const putCmd = sent.find((c) => c instanceof PutObjectCommand) as PutObjectCommand
    expect(putCmd.input).toEqual({
      Bucket: 'luva-media',
      Key: 'avatars/u1/b.webp',
      Body: payload,
      ContentType: 'image/webp',
      CacheControl: 'public, max-age=31536000, immutable',
    })

    await storage.deleteObject('luva-media', 'avatars/u1/b.webp')
    const delCmd = sent.find((c) => c instanceof DeleteObjectCommand) as DeleteObjectCommand
    expect(delCmd.input).toEqual({ Bucket: 'luva-media', Key: 'avatars/u1/b.webp' })
  })

  test('validates bucket and key before invoking S3 client', async () => {
    let called = false
    const storage = new S3ObjectStorage({
      send: async () => {
        called = true
        return {}
      },
    })

    await expect(storage.getObject('luva-media', '../secret')).rejects.toBeInstanceOf(
      InvalidStorageKeyError,
    )
    expect(called).toBe(false)
  })
})

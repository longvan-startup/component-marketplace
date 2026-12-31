/** Encrypted cookies of the GitHub connection. Only this API can read or write them. */
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto'
import type { Request, Response } from 'express'
import type { z } from 'zod'

const IV_BYTES = 12
const TAG_BYTES = 16

export interface SealedCookie<T> {
  write(res: Response, value: T, maxAgeMs: number): void
  /** @returns null when the cookie is missing, changed, or sealed under another name. */
  read(req: Request): T | null
  clear(res: Response): void
}

export function sealedCookie<T>(
  name: string,
  schema: z.ZodType<T>,
  config: { secret: string; secure: boolean },
): SealedCookie<T> {
  const key = Buffer.from(hkdfSync('sha256', config.secret, '', 'control-room-cookie', 32))
  // Lax: GitHub sends the browser back with a normal navigation, which must carry the cookie.
  const options = { httpOnly: true, secure: config.secure, sameSite: 'lax', path: '/' } as const

  function open(sealed: string): unknown {
    const bytes = Buffer.from(sealed, 'base64url')
    if (bytes.length <= IV_BYTES + TAG_BYTES) return null
    try {
      const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, IV_BYTES), {
        authTagLength: TAG_BYTES,
      })
      decipher.setAAD(Buffer.from(name))
      decipher.setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES))
      const text = Buffer.concat([
        decipher.update(bytes.subarray(IV_BYTES + TAG_BYTES)),
        decipher.final(),
      ])
      return JSON.parse(text.toString('utf8'))
    } catch {
      return null
    }
  }

  return {
    write(res, value, maxAgeMs) {
      const iv = randomBytes(IV_BYTES)
      const cipher = createCipheriv('aes-256-gcm', key, iv, { authTagLength: TAG_BYTES })
      cipher.setAAD(Buffer.from(name))
      const body = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()])
      const sealed = Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url')
      res.cookie(name, sealed, { ...options, maxAge: maxAgeMs })
    },
    read(req) {
      const found = (req.headers.cookie ?? '')
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${name}=`))
      if (!found) return null
      const parsed = schema.safeParse(open(found.slice(name.length + 1)))
      return parsed.success ? parsed.data : null
    },
    clear(res) {
      res.clearCookie(name, options)
    },
  }
}

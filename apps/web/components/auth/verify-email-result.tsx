'use client'

import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button } from '@marketplace/web-kit/ui/button'
import { Card } from '@marketplace/web-kit/ui/card'
/**
 * Kết quả xác minh email. Thành công: cookie phiên đã được API đặt khi bấm
 * link. Nếu trang đăng ký còn mở ở tab khác thì tab đó về trang chủ, còn tab
 * này đếm ngược rồi tự đóng. Không có tab nào chờ thì chính tab này về trang chủ.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { announceEmailVerified } from '../../features/auth/email-verified'
import { useMessages } from '../../i18n/client'

const REDIRECT_SECONDS = 5
/** A browser that refuses to close the tab leaves this page running. */
const CLOSE_REFUSED_MS = 400

export function VerifyEmailResult({ failed }: { failed: boolean }) {
  const router = useRouter()
  const m = useMessages().auth.verify
  const [seconds, setSeconds] = useState(REDIRECT_SECONDS)
  const [heard, setHeard] = useState(false)

  useEffect(() => (failed ? undefined : announceEmailVerified(() => setHeard(true))), [failed])

  const finish = useCallback(() => {
    const goHome = () => {
      router.replace('/')
      router.refresh()
    }
    if (!heard) return goHome()
    window.close()
    setTimeout(goHome, CLOSE_REFUSED_MS)
  }, [heard, router])

  useEffect(() => {
    if (failed) return
    if (seconds === 0) {
      finish()
      return
    }
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [failed, seconds, finish])

  return (
    <section className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{m.title}</h1>
      </header>
      <Card className="flex flex-col gap-4 p-6">
        {failed ? (
          <>
            <AuthStatusBanner variant="error">{m.expired}</AuthStatusBanner>
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-badge bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              {m.toLogin}
            </Link>
          </>
        ) : (
          <>
            <AuthStatusBanner variant="success">{m.done}</AuthStatusBanner>
            <p className="text-center text-sm text-muted-foreground">
              {heard ? m.closing(seconds) : m.redirect(seconds)}
            </p>
            <Button onClick={finish}>{heard ? m.closeNow : m.goHome}</Button>
          </>
        )}
      </Card>
    </section>
  )
}

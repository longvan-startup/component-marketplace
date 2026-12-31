'use client'

import { useCallback, useRef, useState } from 'react'
import type { TransferConfirmation, TransferResult } from './vietqr-labels'

export type TransferStatus = 'pending' | 'confirmed' | 'failed'

export interface TransferReceipt extends TransferResult {
  status: TransferStatus
  /** Only ever the code the app returned. */
  referenceCode?: string
}

/**
 * Tracks one submitted transfer. It stays `pending` until `confirm` answers, and
 * forever without it: the component cannot know on its own that money has arrived.
 */
export function useTransferRequest(
  confirm?: (request: TransferResult) => Promise<TransferConfirmation>,
) {
  const [receipt, setReceipt] = useState<TransferReceipt | null>(null)
  const latest = useRef(0)

  const reset = useCallback(() => {
    latest.current += 1
    setReceipt(null)
  }, [])

  const submit = async (request: TransferResult) => {
    latest.current += 1
    const id = latest.current
    setReceipt({ ...request, status: 'pending' })
    if (!confirm) return
    let next: TransferReceipt
    try {
      const { referenceCode } = await confirm(request)
      next = { ...request, status: 'confirmed', referenceCode }
    } catch {
      next = { ...request, status: 'failed' }
    }
    /* a late answer must not land on a newer transfer */
    if (id === latest.current) setReceipt(next)
  }

  return { receipt, submit, reset }
}

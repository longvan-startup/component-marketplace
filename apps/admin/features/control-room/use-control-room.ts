'use client'

import type { ControlRoomResponse, ReleaseTarget, StartReleaseRequest } from '@marketplace/shared'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ControlRoomError,
  type ControlRoomProblem,
  getControlRoomSource,
  isClosed,
} from './control-room-source'
import { isMoving, REQUEST_SHOWN_MS } from './release-state'

const MOVING_MS = 12_000
/** A request was sent but GitHub has not listed its run yet. */
const REQUESTED_MS = 4_000

/** GitHub needs a moment before an approved run stops saying it waits. */
const APPROVED_MS = 2_000

const problemOf = (error: unknown): ControlRoomProblem =>
  error instanceof ControlRoomError ? error.problem : 'unavailable'

/** Reads the Control Room, and keeps reading only while a build or release is moving. */
export function useControlRoom(apiMode: ApiMode) {
  const source = useMemo(() => getControlRoomSource(apiMode), [apiMode])
  const [data, setData] = useState<ControlRoomResponse | null>(null)
  const [problem, setProblem] = useState<ControlRoomProblem | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  /** Target asked to release, with the run it had before, until the new run shows up. */
  const [requested, setRequested] = useState<{
    target: ReleaseTarget
    previousRunId: number | null
    at: number
  } | null>(null)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const turn = ++latest.current
    setRefreshing(true)
    try {
      const next = await source.read()
      if (turn !== latest.current) return
      setData(next)
      setProblem(null)
      setRequested((current) => {
        if (!current || Date.now() - current.at > REQUEST_SHOWN_MS) return null
        const run = next.targets.find((entry) => entry.target === current.target)?.run
        return (run?.id ?? null) === current.previousRunId ? current : null
      })
    } catch (error) {
      if (turn !== latest.current) return
      const found = problemOf(error)
      setProblem(found)
      if (isClosed(found)) setData(null)
    } finally {
      if (turn === latest.current) setRefreshing(false)
    }
  }, [source])

  useEffect(() => {
    void refresh()
    return () => {
      latest.current += 1
    }
  }, [refresh])

  const every = requested ? REQUESTED_MS : data && isMoving(data) ? MOVING_MS : null
  useEffect(() => {
    if (every === null) return
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh()
    }, every)
    return () => window.clearInterval(timer)
  }, [every, refresh])

  /** @returns null once GitHub accepted the request, or why it was refused. */
  const start = async (request: StartReleaseRequest): Promise<ControlRoomProblem | null> => {
    try {
      await source.start(request)
    } catch (error) {
      void refresh()
      return problemOf(error)
    }
    const run = data?.targets.find((entry) => entry.target === request.target)?.run
    setRequested({ target: request.target, previousRunId: run?.id ?? null, at: Date.now() })
    void refresh()
    return null
  }

  /** @returns null once GitHub took the approval, or why it was refused. */
  const approve = async (actionId: number): Promise<ControlRoomProblem | null> => {
    try {
      await source.approve(actionId)
    } catch (error) {
      const found = problemOf(error)
      if (isClosed(found)) void refresh()
      return found
    }
    await new Promise((resolve) => setTimeout(resolve, APPROVED_MS))
    await refresh()
    return null
  }

  const disconnect = async (): Promise<void> => {
    await source.disconnect().catch(() => undefined)
    await refresh()
  }

  return {
    data,
    problem,
    refreshing,
    requested: requested?.target ?? null,
    refresh,
    start,
    approve,
    disconnect,
    source,
  }
}

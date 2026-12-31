'use client'

import type { ControlRoomActionsResponse, ControlRoomJobs } from '@marketplace/shared'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ControlRoomError, type ControlRoomSource } from './control-room-source'

const MOVING_MS = 15_000
/** Also while something waits for approval, which can take days. */
const QUIET_MS = 60_000

/** Reads the GitHub Actions runs, again whenever `version` changes and on a timer. */
export function useActions(source: ControlRoomSource, version: string) {
  const [data, setData] = useState<ControlRoomActionsResponse | null>(null)
  const [failed, setFailed] = useState(false)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const turn = ++latest.current
    try {
      const next = await source.actions()
      if (turn !== latest.current) return
      setData(next)
      setFailed(false)
    } catch {
      if (turn === latest.current) setFailed(true)
    }
  }, [source])

  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` asks for a new reading.
  useEffect(() => {
    void refresh()
    return () => {
      latest.current += 1
    }
  }, [refresh, version])

  const moving = data?.actions.some(({ state }) => state === 'running' || state === 'queued')
  const every = moving ? MOVING_MS : QUIET_MS
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh()
    }, every)
    return () => window.clearInterval(timer)
  }, [every, refresh])

  /** @returns null once GitHub took the request, or why it did not. */
  const rerun = async (id: number): Promise<'refused' | 'failed' | null> => {
    try {
      await source.rerun(id)
    } catch (error) {
      const refused = error instanceof ControlRoomError && error.problem === 'not-rerunnable'
      if (refused) void refresh()
      return refused ? 'refused' : 'failed'
    }
    void refresh()
    return null
  }

  return { data, failed, refresh, rerun }
}

/** The jobs of one opened run, read again each time the list was (`version`). */
export function useJobs(source: ControlRoomSource, id: number, version: string) {
  const [jobs, setJobs] = useState<ControlRoomJobs | null>(null)
  const [failed, setFailed] = useState(false)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` asks for a new reading.
  useEffect(() => {
    let current = true
    source.jobs(id).then(
      (next) => {
        if (!current) return
        setJobs(next)
        setFailed(false)
      },
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [source, id, version])

  return { jobs, failed }
}

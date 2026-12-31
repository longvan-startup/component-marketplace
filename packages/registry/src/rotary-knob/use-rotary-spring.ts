'use client'

/** Damped spring angular interpolation hook respecting reduced motion preference. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'

export function useRotarySpring(targetAngle: number, stiffness: number) {
  const [displayAngle, setDisplayAngle] = useState(targetAngle)
  const springRef = useRef({ angle: targetAngle, target: targetAngle, vel: 0 })
  const stiffRef = useRef(stiffness)
  stiffRef.current = stiffness
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  useEffect(() => {
    const loop = createFrameLoop((dt) => {
      const s = springRef.current
      const clamped = Math.min(dt, 0.05)
      const k = Math.max(6, stiffRef.current) * 18
      const d = Math.sqrt(k) * 1.55
      const acc = (s.target - s.angle) * k - s.vel * d
      s.vel += acc * clamped
      s.angle += s.vel * clamped
      if (Math.abs(s.target - s.angle) < 0.08 && Math.abs(s.vel) < 0.2) {
        s.angle = s.target
        s.vel = 0
        setDisplayAngle(s.target)
        loop.sleep()
        return
      }
      setDisplayAngle(s.angle)
    })
    loopRef.current = loop
    return () => loop.sleep()
  }, [])

  const setTarget = useCallback((nextAngle: number) => {
    springRef.current.target = nextAngle
    if (prefersReducedMotion()) {
      springRef.current.angle = nextAngle
      springRef.current.vel = 0
      setDisplayAngle(nextAngle)
      loopRef.current?.sleep()
      return
    }
    loopRef.current?.wake()
  }, [])

  useEffect(() => {
    setTarget(targetAngle)
  }, [targetAngle, setTarget])

  return { displayAngle, setTarget }
}

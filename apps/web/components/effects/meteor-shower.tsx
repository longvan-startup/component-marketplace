'use client'

import { useRef } from 'react'
import {
  advanceMeteor,
  MAX_METEORS,
  type Meteor,
  meteorAlpha,
  nextMeteorDelay,
  spawnMeteor,
} from './meteor-model'
import { type CanvasFrame, useCanvasLoop } from './use-canvas-loop'

/* A rare, thin shooting star with a long fading tail and a small glowing head.
   Nothing is drawn under prefers-reduced-motion. Purely decorative. */
export function MeteorShower({ token = '--color-primary' }: { token?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const meteors = useRef<Meteor[]>([])
  const nextAt = useRef(1.2)

  useCanvasLoop(canvasRef, token, ({ ctx, width, height, dt, time, rgb, still }: CanvasFrame) => {
    if (still) return
    if (time >= nextAt.current && meteors.current.length < MAX_METEORS) {
      meteors.current.push(spawnMeteor(width, height, Math.random))
      nextAt.current = time + nextMeteorDelay(Math.random)
    }
    meteors.current = meteors.current.flatMap((meteor) => advanceMeteor(meteor, dt) ?? [])

    ctx.lineCap = 'round'
    for (const meteor of meteors.current) {
      const alpha = meteorAlpha(meteor)
      const speed = Math.hypot(meteor.vx, meteor.vy)
      const tailX = meteor.x - (meteor.vx / speed) * meteor.tail
      const tailY = meteor.y - (meteor.vy / speed) * meteor.tail
      const trail = ctx.createLinearGradient(tailX, tailY, meteor.x, meteor.y)
      trail.addColorStop(0, `rgba(${rgb}, 0)`)
      trail.addColorStop(0.7, `rgba(${rgb}, ${(alpha * 0.35).toFixed(3)})`)
      trail.addColorStop(1, `rgba(${rgb}, ${alpha.toFixed(3)})`)
      ctx.strokeStyle = trail
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(tailX, tailY)
      ctx.lineTo(meteor.x, meteor.y)
      ctx.stroke()

      const glow = ctx.createRadialGradient(meteor.x, meteor.y, 0, meteor.x, meteor.y, 7)
      glow.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`)
      glow.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(meteor.x, meteor.y, 7, 0, Math.PI * 2)
      ctx.fill()
    }
  })

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />
}

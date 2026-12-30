'use client'

/** First three sculpted button variants: CNC Keycap, Magnetic Pull, Specular Border. */
import { type CSSProperties, type PointerEvent, useState } from 'react'

export type ButtonFinish = 'dark' | 'light'

export function clampMagneticOffset(
  normX: number,
  normY: number,
  strength: number,
): { x: number; y: number } {
  const max = Math.max(2, Math.min(20, strength))
  const dx = Math.max(-0.5, Math.min(0.5, normX - 0.5)) * 2
  const dy = Math.max(-0.5, Math.min(0.5, normY - 0.5)) * 2
  return { x: Number((dx * max).toFixed(1)), y: Number((dy * max * 0.72).toFixed(1)) }
}

export function CncKeyButton({
  label,
  travel,
  finish,
  onClick,
}: {
  label: string
  travel: number
  finish: ButtonFinish
  onClick: () => void
}) {
  const [pressed, setPressed] = useState(false)
  const [hits, setHits] = useState(0)
  const depth = Math.max(2, Math.min(6, travel))
  const dark = finish === 'dark'
  return (
    <button
      type="button"
      data-sculpt-cnc=""
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onClick={() => {
        setHits((n) => n + 1)
        onClick()
      }}
      style={{
        transform: pressed ? `translateY(${depth - 1}px)` : 'translateY(0px)',
        boxShadow: pressed
          ? `0 1px 0 ${dark ? '#06070b' : '#b7b3a8'}`
          : `0 ${depth}px 0 ${dark ? '#06070b' : '#b7b3a8'}, inset 0 1px 0 ${dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.9)'}`,
      }}
      className={`h-11 w-full cursor-pointer rounded-xl border px-3.5 text-xs font-semibold transition-[transform,box-shadow] duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
        dark
          ? 'border-white/18 bg-linear-to-b from-[#2b2e3a] to-[#1b1d26] text-white'
          : 'border-black/15 bg-linear-to-b from-[#ffffff] to-[#e7e4dc] text-[#161513]'
      }`}
    >
      {label} {hits > 0 ? `· ${hits}` : ''}
    </button>
  )
}

export function MagneticButton({
  label,
  magnetic,
  finish,
  onClick,
}: {
  label: string
  magnetic: number
  finish: ButtonFinish
  onClick: () => void
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setOffset(
      clampMagneticOffset(
        (e.clientX - r.left) / Math.max(1, r.width),
        (e.clientY - r.top) / Math.max(1, r.height),
        magnetic,
      ),
    )
  }
  const dark = finish === 'dark'
  return (
    <button
      type="button"
      data-sculpt-mag=""
      onPointerMove={onMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      onClick={onClick}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className={`h-11 w-full cursor-pointer rounded-xl border px-3.5 text-xs font-semibold transition-transform duration-200 ease-out active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
        dark
          ? 'border-white/18 bg-[#181a24] text-white hover:border-white/35'
          : 'border-black/16 bg-[#18181b] text-[#fafaf9] hover:bg-[#27272a]'
      }`}
    >
      <span
        className="inline-block transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${(offset.x * 0.35).toFixed(1)}px, ${(offset.y * 0.35).toFixed(1)}px, 0)`,
        }}
      >
        {label}
      </span>
    </button>
  )
}

export function SpecularBorderButton({
  label,
  finish,
  onClick,
}: {
  label: string
  finish: ButtonFinish
  onClick: () => void
}) {
  const [pos, setPos] = useState({ x: 50, y: 50, hot: false })
  const dark = finish === 'dark'
  return (
    <button
      type="button"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setPos({
          x: Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100),
          y: Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100),
          hot: true,
        })
      }}
      onPointerLeave={() => setPos((p) => ({ ...p, hot: false }))}
      onClick={onClick}
      style={
        {
          '--sx': `${pos.x}%`,
          '--sy': `${pos.y}%`,
          background: pos.hot
            ? `radial-gradient(95px circle at var(--sx) var(--sy), ${dark ? 'rgba(167,139,250,0.9)' : 'rgba(99,102,241,0.85)'}, ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.14)'} 68%)`
            : dark
              ? 'rgba(255,255,255,0.14)'
              : 'rgba(0,0,0,0.14)',
        } as CSSProperties
      }
      className="h-11 w-full cursor-pointer rounded-xl p-[1.5px] transition-transform duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
    >
      <span
        className={`flex h-full w-full items-center justify-center rounded-[10.5px] px-3 text-xs font-semibold ${
          dark ? 'bg-[#12131a] text-white' : 'bg-[#fbfaf6] text-[#161513]'
        }`}
      >
        {label}
      </span>
    </button>
  )
}

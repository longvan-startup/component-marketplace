'use client'

/** Shared types, defaults, class joining, and optional tactile click audio hook. */
import { type ButtonHTMLAttributes, useRef } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'

export type ButtonTheme = 'light' | 'dark'
export type ButtonVariant = 'neutral' | 'cobalt' | 'vermilion' | 'emerald'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type AsyncButtonStatus = 'idle' | 'busy' | 'done'

export interface SculptedButtonBaseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  theme?: ButtonTheme
  sfx?: boolean
}

export interface SculptedButtonsLabels {
  stageLabel: string
  cncLabel: string
  cncSub: string
  magLabel: string
  magSub: string
  beamLabel: string
  beamSub: string
  inkLabel: string
  inkSub: string
  asyncIdle: string
  asyncBusy: string
  asyncDone: string
  asyncSub: string
  rollLabel: string
  rollHover: string
  rollSub: string
}

export interface SculptedButtonsProps {
  magnetic?: number
  travel?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<SculptedButtonsLabels>
}

export const DEFAULT_SCULPTED_LABELS: SculptedButtonsLabels = {
  stageLabel: 'Six reusable tactile button primitives in a 2x3 specimen sheet',
  cncLabel: 'CNC Press',
  cncSub: 'Mechanical press travel',
  magLabel: 'Magnetic Pull',
  magSub: 'Spring cursor pull',
  beamLabel: 'Spotlight Rim',
  beamSub: 'Edge light tracking',
  inkLabel: 'Ink Ripple',
  inkSub: 'Floods from cursor',
  asyncIdle: 'Publish release',
  asyncBusy: 'Syncing…',
  asyncDone: 'Published',
  asyncSub: 'Async status morph',
  rollLabel: 'Roll Label',
  rollHover: 'Open draft',
  rollSub: 'Dual-layer shutter roll',
}

export function cx(...classes: Array<string | undefined | false>): string {
  return classes.filter(Boolean).join(' ')
}

export function useOptionalSfx(enabled?: boolean) {
  const audioRef = useRef<AudioContext | null>(null)
  return (kind: 'on' | 'latch' = 'on') => {
    if (enabled) playTactileClick(audioRef, kind)
  }
}

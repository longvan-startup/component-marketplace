'use client'

/** Physical editorial dossier card with top index tab and material finish for SpringFileStack. */
import type { PointerEvent } from 'react'
import type { FileCardId, StackTransform } from './file-stack-math'
import type { SpringFileStackLabels } from './spring-stack-labels'

/** Resolves localized tab, title, body, and footer copy for a dossier card ID. */
export function cardCopyFor(m: SpringFileStackLabels, id: FileCardId) {
  if (id === 'spec')
    return { tab: m.specTab, title: m.specTitle, body: m.specBody, foot: m.specFoot }
  if (id === 'receipt')
    return { tab: m.recTab, title: m.recTitle, body: m.recBody, foot: m.recFoot }
  if (id === 'blueprint')
    return { tab: m.cadTab, title: m.cadTitle, body: m.cadBody, foot: m.cadFoot }
  return { tab: m.arcTab, title: m.arcTitle, body: m.arcBody, foot: m.arcFoot }
}

interface CardMaterial {
  surface: string
  tab: string
  border: string
  titleColor: string
  bodyColor: string
  metaColor: string
  code: string
}

const MATERIALS: Record<FileCardId, CardMaterial> = {
  spec: {
    surface: 'bg-[#171923]',
    tab: 'bg-[#202330] text-[#d6dae6]',
    border: 'border-white/14',
    titleColor: 'text-white',
    bodyColor: 'text-[#a3a9bc]',
    metaColor: 'text-[#757c91]',
    code: 'DOC-01 · v2.8',
  },
  receipt: {
    surface: 'bg-[#efeae0]',
    tab: 'bg-[#e3ddd0] text-[#3a362f]',
    border: 'border-black/14',
    titleColor: 'text-[#171512]',
    bodyColor: 'text-[#555047]',
    metaColor: 'text-[#7c7569]',
    code: 'INV-02 · PAID',
  },
  blueprint: {
    surface: 'bg-[#111e33]',
    tab: 'bg-[#182b47] text-sky-200',
    border: 'border-sky-300/22',
    titleColor: 'text-sky-50',
    bodyColor: 'text-sky-200/75',
    metaColor: 'text-sky-300/60',
    code: 'CAD-03 · GRID',
  },
  archive: {
    surface: 'bg-[#13221d]',
    tab: 'bg-[#1b3028] text-emerald-200',
    border: 'border-emerald-300/20',
    titleColor: 'text-emerald-50',
    bodyColor: 'text-emerald-200/75',
    metaColor: 'text-emerald-300/60',
    code: 'LOG-04 · SIGN',
  },
}

export function FileStackCard({
  id,
  tabLabel,
  title,
  summary,
  footer,
  isTop,
  dragging,
  slot,
  onSelect,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  id: FileCardId
  tabLabel: string
  title: string
  summary: string
  footer: string
  isTop: boolean
  dragging: boolean
  slot: StackTransform
  onSelect: () => void
  onPointerDown?: (e: PointerEvent<HTMLButtonElement>) => void
  onPointerMove?: (e: PointerEvent<HTMLButtonElement>) => void
  onPointerUp?: (e: PointerEvent<HTMLButtonElement>) => void
}) {
  const mat = MATERIALS[id]
  return (
    <button
      type="button"
      data-stack-card={id}
      aria-pressed={isTop}
      onClick={onSelect}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{
        zIndex: slot.zIndex,
        transform: `translate3d(${slot.x.toFixed(1)}px, ${slot.y.toFixed(1)}px, 0) rotate(${slot.rotate.toFixed(2)}deg) scale(${slot.scale.toFixed(3)})`,
        transition: dragging
          ? 'none'
          : 'transform 420ms cubic-bezier(0.22, 1.24, 0.36, 1), box-shadow 250ms ease',
      }}
      className={`absolute inset-x-0 bottom-0 flex h-[176px] w-full flex-col justify-between rounded-2xl border p-4 text-left shadow-[0_18px_36px_rgba(0,0,0,0.42)] outline-none focus-visible:ring-2 focus-visible:ring-white/75 ${
        isTop ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-pointer'
      } ${mat.surface} ${mat.border}`}
    >
      {/* Top index tab strip */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.06em] ${mat.tab}`}
        >
          {tabLabel}
        </span>
        <span className={`font-mono text-[10px] tabular-nums ${mat.metaColor}`}>{mat.code}</span>
      </div>

      <div className="flex flex-col gap-1">
        <p className={`text-sm font-semibold tracking-tight ${mat.titleColor}`}>{title}</p>
        <p className={`line-clamp-2 text-xs leading-relaxed ${mat.bodyColor}`}>{summary}</p>
      </div>

      <div
        className={`flex items-center justify-between border-t pt-2 font-mono text-[10px] ${mat.border} ${mat.metaColor}`}
      >
        <span>{footer}</span>
        <span>{isTop ? '●' : '○'}</span>
      </div>
    </button>
  )
}

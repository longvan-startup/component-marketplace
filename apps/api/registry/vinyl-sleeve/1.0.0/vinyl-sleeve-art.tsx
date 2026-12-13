/** Geometric Bauhaus / Braun SVG sleeve artwork for VinylSleevePlayer. */
import type { VinylAlbum } from './vinyl-sleeve-data'

export function VinylAlbumArt({ art }: { art: VinylAlbum['art'] }) {
  if (art === 'kyoto') {
    return (
      <svg aria-hidden="true" viewBox="0 0 120 120" className="h-full w-full">
        <rect width="120" height="120" fill="#e8e2d3" />
        <circle cx="60" cy="62" r="34" fill="#d94e28" />
        <rect x="0" y="62" width="120" height="58" fill="#1e242b" />
        <line x1="20" y1="84" x2="100" y2="84" stroke="#e8e2d3" strokeWidth="2" />
        <line x1="34" y1="96" x2="86" y2="96" stroke="#e8e2d3" strokeWidth="1.5" opacity=".6" />
      </svg>
    )
  }
  if (art === 'concrete') {
    return (
      <svg aria-hidden="true" viewBox="0 0 120 120" className="h-full w-full">
        <rect width="120" height="120" fill="#d8dbd5" />
        <polygon points="0,120 75,20 120,120" fill="#2e5e4e" />
        <circle cx="88" cy="34" r="14" fill="#1c1b19" />
      </svg>
    )
  }
  if (art === 'zurich') {
    return (
      <svg aria-hidden="true" viewBox="0 0 120 120" className="h-full w-full">
        <rect width="120" height="120" fill="#1d1c1a" />
        <rect x="16" y="16" width="40" height="40" fill="#c98a18" />
        <rect x="64" y="16" width="40" height="40" fill="#ebe7dd" />
        <rect x="16" y="64" width="88" height="40" fill="#3a3833" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" className="h-full w-full">
      <rect width="120" height="120" fill="#e6ecf0" />
      <path d="M0 72 Q30 56 60 72 T120 72 L120 120 L0 120 Z" fill="#31577a" />
      <path d="M0 90 Q35 78 70 90 T120 90 L120 120 L0 120 Z" fill="#1f3a52" />
      <circle cx="34" cy="34" r="15" fill="#d9a05b" />
    </svg>
  )
}

/** Pure spread pairing, 3D book-flip lighting, and drag-turn math for MangaSpreadReader. */

export interface MangaPage {
  id: string
  pageNumber: number
  imageUrl?: string
  alt?: string
  dialogue: string
  sfx: string
  caption: string
  tint: string
}

export interface MangaSpread {
  index: number
  left: MangaPage
  right: MangaPage | null
}

export const DEFAULT_MANGA_PAGES: readonly MangaPage[] = [
  {
    id: 'p1',
    pageNumber: 1,
    dialogue: 'The moon sits right above the seventh spire...',
    sfx: 'WHOOSH',
    caption: 'Scene 1 · Rooftop at Midnight',
    tint: '#ede9fe',
  },
  {
    id: 'p2',
    pageNumber: 2,
    dialogue: 'There he is. Do not blink now.',
    sfx: 'FLASH!',
    caption: 'Scene 1 · Rooftop at Midnight',
    tint: '#f4f4f5',
  },
  {
    id: 'p3',
    pageNumber: 3,
    dialogue: 'First form: Crescent Shadow Strike!',
    sfx: 'CLANG!!',
    caption: 'Scene 2 · Steel in the Rain',
    tint: '#e0f2fe',
  },
  {
    id: 'p4',
    pageNumber: 4,
    dialogue: 'Too fast. I barely parried that arc.',
    sfx: 'SLASH!',
    caption: 'Scene 2 · Steel in the Rain',
    tint: '#fce7f3',
  },
  {
    id: 'p5',
    pageNumber: 5,
    dialogue: 'This duel has only just begun.',
    sfx: 'BOOM!!',
    caption: 'Scene 3 · Chapter Finale',
    tint: '#fef3c7',
  },
  {
    id: 'p6',
    pageNumber: 6,
    dialogue: 'End of Chapter 42. Next: Falling Sky.',
    sfx: 'FIN',
    caption: 'Scene 3 · Chapter Finale',
    tint: '#dcfce7',
  },
]

export const DEFAULT_MANGA_PAGES_VI: readonly MangaPage[] = [
  {
    id: 'p1',
    pageNumber: 1,
    dialogue: 'Mặt trăng đã đứng ngay trên đỉnh tháp thứ bảy...',
    sfx: 'VÙÙÙ',
    caption: 'Cảnh 1 · Mái nhà lúc nửa đêm',
    tint: '#ede9fe',
  },
  {
    id: 'p2',
    pageNumber: 2,
    dialogue: 'Hắn kia rồi. Đừng chớp mắt lúc này.',
    sfx: 'LOÉ!',
    caption: 'Cảnh 1 · Mái nhà lúc nửa đêm',
    tint: '#f4f4f5',
  },
  {
    id: 'p3',
    pageNumber: 3,
    dialogue: 'Chiêu thức đầu tiên: Ảnh Nguyệt Trảm!',
    sfx: 'KENG!!',
    caption: 'Cảnh 2 · Lưỡi thép trong mưa',
    tint: '#e0f2fe',
  },
  {
    id: 'p4',
    pageNumber: 4,
    dialogue: 'Nhanh quá. Mình vừa kịp đỡ đường kiếm đó.',
    sfx: 'XOẸT!',
    caption: 'Cảnh 2 · Lưỡi thép trong mưa',
    tint: '#fce7f3',
  },
  {
    id: 'p5',
    pageNumber: 5,
    dialogue: 'Trận đấu này mới chỉ thực sự bắt đầu.',
    sfx: 'ẦM!!',
    caption: 'Cảnh 3 · Cao trào cuối chương',
    tint: '#fef3c7',
  },
  {
    id: 'p6',
    pageNumber: 6,
    dialogue: 'Hết Chương 42. Kỳ sau: Bầu trời sụp đổ.',
    sfx: 'HẾT',
    caption: 'Cảnh 3 · Cao trào cuối chương',
    tint: '#dcfce7',
  },
]

export function buildSpreads(pages: readonly MangaPage[]): MangaSpread[] {
  const spreads: MangaSpread[] = []
  for (let i = 0; i < pages.length; i += 2) {
    const left = pages[i]
    if (!left) continue
    spreads.push({
      index: spreads.length,
      left,
      right: pages[i + 1] ?? null,
    })
  }
  return spreads
}

export function clampSpreadIndex(index: number, spreadCount: number): number {
  if (spreadCount <= 0) return 0
  return Math.max(0, Math.min(spreadCount - 1, Math.floor(index)))
}

/** Smooth ease-in-out cubic curve for physical paper momentum. */
export function easePageTurn(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
}

/** Computes realistic Lambertian page shading & spine cast shadow from flip progress p in [0, 1]. */
export function computeLeafLighting(progress: number): {
  angleDeg: number
  frontShade: number
  backShade: number
  castOpacity: number
  showBackFace: boolean
} {
  const p = Math.max(0, Math.min(1, progress))
  const angleDeg = -p * 180
  const arch = Math.sin(p * Math.PI)
  return {
    angleDeg,
    frontShade: Number((arch * 0.34).toFixed(3)),
    backShade: Number((Math.max(0, 1 - p) * 0.28).toFixed(3)),
    castOpacity: Number((arch * 0.36).toFixed(3)),
    showBackFace: p >= 0.5,
  }
}

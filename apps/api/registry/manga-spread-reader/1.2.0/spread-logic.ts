/** Pure spread pairing, 3D book-flip lighting, and drag-turn math for MangaSpreadReader. */

export interface MangaPage {
  id: string
  pageNumber: number
  imageUrl?: string
  alt?: string
  dialogue?: string
  sfx?: string
  caption?: string
  tint?: string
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
    imageUrl: '/demo/manga-spread/page-01.webp',
    alt: 'Black-and-white manga page showing a crescent moon above a wooden pagoda and a cloaked figure on rooftops',
    caption: 'Scene 1 — Rooftop at Midnight',
  },
  {
    id: 'p2',
    pageNumber: 2,
    imageUrl: '/demo/manga-spread/page-02.webp',
    alt: 'Black-and-white manga page showing hooded eyes, a hand gripping a katana hilt, and a sudden slash flash',
    caption: 'Scene 1 — Rooftop at Midnight',
  },
  {
    id: 'p3',
    pageNumber: 3,
    imageUrl: '/demo/manga-spread/page-03.webp',
    alt: 'Black-and-white manga page depicting heavy rain over dark eaves and a curved sword arc slicing raindrops',
    caption: 'Scene 2 — Steel in the Rain',
  },
  {
    id: 'p4',
    pageNumber: 4,
    imageUrl: '/demo/manga-spread/page-04.webp',
    alt: 'Black-and-white manga page of a fighter leaping between rooftops with blades clashing in sparks',
    caption: 'Scene 2 — Steel in the Rain',
  },
  {
    id: 'p5',
    pageNumber: 5,
    imageUrl: '/demo/manga-spread/page-05.webp',
    alt: 'Black-and-white manga page showing a solitary warrior on a mountain ridge at sunrise',
    caption: 'Scene 3 — First Light',
  },
  {
    id: 'p6',
    pageNumber: 6,
    imageUrl: '/demo/manga-spread/page-06.webp',
    alt: 'Black-and-white manga closing page with a glowing lantern on wet stone, falling raindrop, and misty hills',
    caption: 'Scene 3 — First Light',
  },
]

export const DEFAULT_MANGA_PAGES_VI: readonly MangaPage[] = [
  {
    id: 'p1',
    pageNumber: 1,
    imageUrl: '/demo/manga-spread/page-01.webp',
    alt: 'Trang truyện tranh đen trắng vẽ vầng trăng khuyết sau tháp gỗ và bóng người trên mái ngói',
    caption: 'Cảnh 1 — Mái nhà lúc nửa đêm',
  },
  {
    id: 'p2',
    pageNumber: 2,
    imageUrl: '/demo/manga-spread/page-02.webp',
    alt: 'Trang truyện tranh đen trắng vẽ đôi mắt dưới mũ trùm, tay nắm chuôi kiếm và tia chớp trắng',
    caption: 'Cảnh 1 — Mái nhà lúc nửa đêm',
  },
  {
    id: 'p3',
    pageNumber: 3,
    imageUrl: '/demo/manga-spread/page-03.webp',
    alt: 'Trang truyện tranh đen trắng vẽ mưa lớn qua mái hiên và đường kiếm chém ngang giọt mưa',
    caption: 'Cảnh 2 — Lưỡi thép trong mưa',
  },
  {
    id: 'p4',
    pageNumber: 4,
    imageUrl: '/demo/manga-spread/page-04.webp',
    alt: 'Trang truyện tranh đen trắng vẽ võ sĩ nhảy qua mái ngói và tia lửa va chạm giữa hai thanh kiếm',
    caption: 'Cảnh 2 — Lưỡi thép trong mưa',
  },
  {
    id: 'p5',
    pageNumber: 5,
    imageUrl: '/demo/manga-spread/page-05.webp',
    alt: 'Trang truyện tranh đen trắng vẽ chiến binh đứng trên đỉnh núi đón ánh bình minh',
    caption: 'Cảnh 3 — Ánh sáng đầu ngày',
  },
  {
    id: 'p6',
    pageNumber: 6,
    imageUrl: '/demo/manga-spread/page-06.webp',
    alt: 'Trang kết truyện tranh đen trắng vẽ đèn lồng trên lan can đá, giọt mưa rơi và núi mờ sương',
    caption: 'Cảnh 3 — Ánh sáng đầu ngày',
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

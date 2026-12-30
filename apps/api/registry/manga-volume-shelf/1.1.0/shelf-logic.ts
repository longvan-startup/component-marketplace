/** Data model, default manga catalog, and 3D cover tilt math for MangaVolumeShelf. */

export interface MangaVolume {
  id: string
  title: string
  volumeLabel: string
  chapterLabel: string
  progressPercent: number
  statusNote: string
  coverImageUrl?: string
  coverMotif?: 'eclipse' | 'horizon' | 'cyber' | 'canopy'
  gradientFrom: string
  gradientTo: string
  bookmarked?: boolean
}

export const DEFAULT_MANGA_VOLUMES: readonly MangaVolume[] = [
  {
    id: 'star-hunter',
    title: 'Star Hunter',
    volumeLabel: 'Vol. 12',
    chapterLabel: 'Ch. 118',
    progressPercent: 64,
    statusNote: 'Page 14 / 22 · Updated 2h ago',
    coverMotif: 'eclipse',
    gradientFrom: '#4c1d95',
    gradientTo: '#09090b',
    bookmarked: true,
  },
  {
    id: 'coffee-academy',
    title: 'Roast & Rhythm',
    volumeLabel: 'Vol. 05',
    chapterLabel: 'Ch. 49',
    progressPercent: 90,
    statusNote: 'Page 18 / 20 · New today',
    coverMotif: 'horizon',
    gradientFrom: '#b45309',
    gradientTo: '#09090b',
    bookmarked: false,
  },
  {
    id: 'iron-storm',
    title: 'Iron Storm 2099',
    volumeLabel: 'Vol. 08',
    chapterLabel: 'Ch. 82',
    progressPercent: 32,
    statusNote: 'Page 7 / 24 · Sci-Fi Action',
    coverMotif: 'cyber',
    gradientFrom: '#0369a1',
    gradientTo: '#09090b',
    bookmarked: false,
  },
  {
    id: 'silent-forest',
    title: 'Silent Canopy',
    volumeLabel: 'Vol. 03',
    chapterLabel: 'Ch. 27',
    progressPercent: 100,
    statusNote: 'Completed · Awaiting Vol. 04',
    coverMotif: 'canopy',
    gradientFrom: '#047857',
    gradientTo: '#09090b',
    bookmarked: true,
  },
]

export const DEFAULT_MANGA_VOLUMES_VI: readonly MangaVolume[] = [
  {
    id: 'star-hunter',
    title: 'Kẻ Săn Sao',
    volumeLabel: 'Tập 12',
    chapterLabel: 'Chương 118',
    progressPercent: 64,
    statusNote: 'Trang 14 / 22 · Cập nhật 2 giờ trước',
    coverMotif: 'eclipse',
    gradientFrom: '#4c1d95',
    gradientTo: '#09090b',
    bookmarked: true,
  },
  {
    id: 'coffee-academy',
    title: 'Học Viện Cà Phê',
    volumeLabel: 'Tập 05',
    chapterLabel: 'Chương 49',
    progressPercent: 90,
    statusNote: 'Trang 18 / 20 · Mới hôm nay',
    coverMotif: 'horizon',
    gradientFrom: '#b45309',
    gradientTo: '#09090b',
    bookmarked: false,
  },
  {
    id: 'iron-storm',
    title: 'Cơn Bão Thép 2099',
    volumeLabel: 'Tập 08',
    chapterLabel: 'Chương 82',
    progressPercent: 32,
    statusNote: 'Trang 7 / 24 · Hành động viễn tưởng',
    coverMotif: 'cyber',
    gradientFrom: '#0369a1',
    gradientTo: '#09090b',
    bookmarked: false,
  },
  {
    id: 'silent-forest',
    title: 'Tán Rừng Lặng',
    volumeLabel: 'Tập 03',
    chapterLabel: 'Chương 27',
    progressPercent: 100,
    statusNote: 'Đã đọc xong · Chờ Tập 04',
    coverMotif: 'canopy',
    gradientFrom: '#047857',
    gradientTo: '#09090b',
    bookmarked: true,
  },
]

export function computeCoverTilt(
  nx: number,
  ny: number,
  maxDeg: number,
): { rotateX: number; rotateY: number } {
  const clampedX = Math.max(0, Math.min(1, nx))
  const clampedY = Math.max(0, Math.min(1, ny))
  return {
    rotateY: Number(((clampedX - 0.5) * 2 * maxDeg).toFixed(2)),
    rotateX: Number(((0.5 - clampedY) * 2 * maxDeg * 0.78).toFixed(2)),
  }
}

export function toggleBookmarkId(savedIds: readonly string[], id: string): string[] {
  return savedIds.includes(id) ? savedIds.filter((item) => item !== id) : [...savedIds, id]
}

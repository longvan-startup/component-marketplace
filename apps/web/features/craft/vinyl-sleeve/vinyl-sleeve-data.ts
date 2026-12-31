/** Editorial album catalog metadata for VinylSleevePlayer using Public Domain museum art. */
export type VinylArtId = 'kyoto' | 'concrete' | 'zurich' | 'pacific'

export interface VinylAlbum {
  id: string
  name: string
  artist: string
  year: string
  coverUrl: string
  coreColor: string
  rpmLabel?: string
  audioUrl?: string
  art?: VinylArtId
}

export type VinylAlbumItem = VinylAlbum

export const VINYL_ALBUMS: readonly VinylAlbum[] = [
  {
    id: 'amber-dusk',
    name: 'Late Rain in Da Lat',
    artist: 'Minh Ha Quartet',
    year: '1978',
    rpmLabel: '33⅓ RPM',
    coreColor: '#c4512d',
    coverUrl: '/demo/vinyl-sleeve/amber-dusk.webp',
    art: 'kyoto',
  },
  {
    id: 'brutalist-noon',
    name: 'Noon Shadow',
    artist: 'Linh & The Brass Tape',
    year: '1983',
    rpmLabel: '45 RPM',
    coreColor: '#2d6a58',
    coverUrl: '/demo/vinyl-sleeve/brutalist-noon.webp',
    art: 'concrete',
  },
  {
    id: 'blue-hour-cafe',
    name: 'After Eleven',
    artist: 'Trio Van Phong',
    year: '1971',
    rpmLabel: '33⅓ RPM',
    coreColor: '#b8832c',
    coverUrl: '/demo/vinyl-sleeve/blue-hour-cafe.webp',
    art: 'zurich',
  },
  {
    id: 'coastline-tape',
    name: 'Salt & Highway',
    artist: 'Nha Trang Wave Club',
    year: '1989',
    rpmLabel: '33⅓ RPM',
    coreColor: '#2f6b8a',
    coverUrl: '/demo/vinyl-sleeve/coastline-tape.webp',
    art: 'pacific',
  },
]

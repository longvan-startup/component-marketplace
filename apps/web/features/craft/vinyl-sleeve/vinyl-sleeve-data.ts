/** Bauhaus / Braun vinyl album artwork metadata for VinylSleevePlayer. */

export interface VinylAlbum {
  id: string
  name: string
  artist: string
  side: string
  year: string
  coreColor: string
  art: 'kyoto' | 'concrete' | 'zurich' | 'pacific'
}

export const VINYL_ALBUMS: readonly VinylAlbum[] = [
  {
    id: 'kyoto',
    name: 'Kyoto Rain Study',
    artist: 'Haruomi Studio · 1979 Remaster',
    side: 'SIDE A · 33⅓ RPM · PRESSING 01',
    year: '1979',
    coreColor: '#d94e28',
    art: 'kyoto',
  },
  {
    id: 'concrete',
    name: 'Concrete Light',
    artist: 'Tadao Acoustic Ensemble',
    side: 'SIDE B · 45 RPM · PRESSING 02',
    year: '1984',
    coreColor: '#2e5e4e',
    art: 'concrete',
  },
  {
    id: 'zurich',
    name: 'Zurich Grid 04',
    artist: 'Müller-Brockmann Tape Works',
    side: 'SIDE A · 33⅓ RPM · PRESSING 03',
    year: '1968',
    coreColor: '#c98a18',
    art: 'zurich',
  },
  {
    id: 'pacific',
    name: 'Pacific Mist',
    artist: 'Okinawa Field Recordings',
    side: 'SIDE A · 33⅓ RPM · PRESSING 04',
    year: '1991',
    coreColor: '#31577a',
    art: 'pacific',
  },
]

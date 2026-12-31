/**
 * Real-world simplified continental polygons (lon, lat in degrees) sampled onto
 * a Fibonacci 3D sphere so SandEarthGlobe renders unmistakable Earth landmasses.
 */
export interface GlobeMarker {
  lat: number
  lon: number
  label?: string
}

export interface SandEarthGrain {
  ox: number
  oy: number
  oz: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  land: boolean
  beacon: boolean
  lat: number
  tone: number
  label?: string
}

type Ring = readonly (readonly [number, number])[]

const CONTINENT_STRINGS: readonly string[] = [
  // North America
  '-168,66 -152,70 -130,70 -112,68 -94,63 -82,62 -78,52 -64,58 -55,52 -64,44 -71,41 -76,35 -81,25 -83,30 -90,29 -97,26 -97,20 -88,21 -83,10 -78,8 -85,11 -95,16 -105,20 -110,24 -117,32 -124,40 -125,49 -136,58 -152,60 -164,55',
  // Greenland
  '-52,60 -42,60 -22,70 -18,81 -42,83 -64,76 -54,68',
  // South America
  '-80,9 -72,12 -60,8 -50,2 -35,-6 -38,-14 -42,-23 -52,-33 -58,-38 -65,-43 -67,-54 -73,-53 -75,-42 -71,-30 -71,-18 -81,-5 -79,2',
  // Europe & British Isles
  '-9,37 -9,43 -2,43 -4,48 2,51 8,54 6,60 14,68 28,71 42,68 58,68 58,52 44,46 36,46 28,41 24,38 18,40 14,45 8,44 2,41 -5,36',
  '-6,50 2,51 0,58 -5,58 -8,54',
  // Africa & Madagascar
  '-17,15 -12,28 -6,36 10,37 15,32 25,32 33,31 43,12 51,11 41,-2 40,-15 34,-26 26,-34 18,-34 14,-22 12,-12 9,-4 9,4 2,6 -8,5 -15,11',
  '44,-25 48,-25 50,-14 47,-13 44,-20',
  // Asia (Arabia, India, Vietnam / Indochina, China, Korea, Siberia)
  '27,40 36,36 35,31 43,13 54,17 60,23 56,26 49,30 62,25 68,23 73,20 77,8 81,15 88,22 92,20 98,14 100,6 103,1 104,10 109,12 109,17 107,21 114,22 121,25 122,31 120,36 124,40 129,35 131,42 140,46 142,54 156,52 164,60 178,66 168,70 135,72 102,76 74,73 58,69 58,52 46,45 38,44',
  // Japan, Indonesia, Philippines
  '130,31 136,34 141,38 145,44 140,43 136,37 131,34',
  '96,5 105,-6 116,-8 125,-8 120,-2 108,2',
  '120,18 126,8 122,7 119,14',
  // Australia & New Zealand
  '114,-22 122,-17 131,-12 136,-12 142,-11 146,-18 153,-27 150,-37 141,-38 135,-34 125,-34 115,-34 113,-26',
  '167,-46 172,-43 178,-37 174,-36 170,-42',
  // Antarctica
  '-180,-72 -120,-74 -60,-64 0,-70 60,-68 120,-67 180,-71 180,-89 -180,-89',
]

const CONTINENTS: readonly Ring[] = CONTINENT_STRINGS.map((str) =>
  str.split(' ').map((pair) => {
    const [lon, lat] = pair.split(',').map(Number)
    return [lon ?? 0, lat ?? 0] as const
  }),
)

export const DEFAULT_GLOBE_MARKERS: readonly GlobeMarker[] = [
  { lat: 10.8, lon: 106.7 },
  { lat: 21.0, lon: 105.8 },
  { lat: 35.7, lon: 139.7 },
  { lat: 51.5, lon: -0.1 },
  { lat: 40.7, lon: -74.0 },
  { lat: -33.9, lon: 151.2 },
]

function pointInRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i]?.[0] ?? 0
    const yi = ring[i]?.[1] ?? 0
    const xj = ring[j]?.[0] ?? 0
    const yj = ring[j]?.[1] ?? 0
    const cross = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi
    if (cross) inside = !inside
  }
  return inside
}

/** True when geographic `(lonDeg, latDeg)` sits on a real Earth landmass. */
export function isEarthLand(lonDeg: number, latDeg: number): boolean {
  for (const ring of CONTINENTS) {
    if (pointInRing(lonDeg, latDeg, ring)) return true
  }
  return false
}

/** Converts geographic `(lonDeg, latDeg)` into a unit sphere 3D point. */
export function geoToUnit3D(lonDeg: number, latDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180
  const lon = (lonDeg * Math.PI) / 180
  const cosLat = Math.cos(lat)
  return [cosLat * Math.sin(lon), -Math.sin(lat), cosLat * Math.cos(lon)]
}

function createGrain(
  x: number,
  y: number,
  z: number,
  land: boolean,
  beacon: boolean,
  lat: number,
  tone: number,
  label?: string,
): SandEarthGrain {
  return {
    ox: x,
    oy: y,
    oz: z,
    x,
    y,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    land,
    beacon,
    lat,
    tone,
    ...(label ? { label } : {}),
  }
}

function makeBeaconGrain(marker: GlobeMarker): SandEarthGrain {
  const [x, y, z] = geoToUnit3D(marker.lon, marker.lat)
  return createGrain(x, y, z, true, true, marker.lat, 1, marker.label?.trim())
}

/** Stable serialization key for comparing marker arrays across re-renders. */
export function buildMarkerKey(markers?: readonly GlobeMarker[]): string {
  return markers
    ? JSON.stringify(markers.map((m) => [m.lat, m.lon, m.label?.trim() ?? '']))
    : '__default__'
}

/** Replaces beacon grains in place while preserving live land/ocean particle state. */
export function replaceBeaconGrains(
  grains: SandEarthGrain[],
  markers?: readonly GlobeMarker[],
): void {
  let write = 0
  for (const g of grains) {
    if (!g.beacon) {
      grains[write] = g
      write += 1
    }
  }
  grains.length = write
  for (const m of markers ?? DEFAULT_GLOBE_MARKERS) grains.push(makeBeaconGrain(m))
}

/** Builds ~2,600 3D grains weighted tightly onto real Earth continents + subtle ocean lattice. */
export function buildEarthSandParticles(markers?: readonly GlobeMarker[]): SandEarthGrain[] {
  const grains: SandEarthGrain[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  const totalSamples = 8800
  for (let i = 0; i < totalSamples; i += 1) {
    const y = 1 - (i / (totalSamples - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    const x = Math.sin(theta) * r
    const z = Math.cos(theta) * r
    const lonDeg = Math.atan2(x, z) * (180 / Math.PI)
    const latDeg = Math.asin(-y) * (180 / Math.PI)
    const land = isEarthLand(lonDeg, latDeg)
    if (!land && i % 16 !== 0) continue
    grains.push(createGrain(x, y, z, land, false, latDeg, ((i * 37) % 100) / 100))
  }
  for (const m of markers ?? DEFAULT_GLOBE_MARKERS) grains.push(makeBeaconGrain(m))
  return grains
}

/** Projects a unit-sphere point using the globe's camera rotation. */
export function projectGlobePoint(x: number, y: number, z: number, rotY: number, rotX: number) {
  const cosY = Math.cos(rotY)
  const sinY = Math.sin(rotY)
  const cosX = Math.cos(rotX)
  const sinX = Math.sin(rotX)
  const x1 = x * cosY - z * sinY
  const z1 = x * sinY + z * cosY
  const y2 = y * cosX - z1 * sinX
  const z2 = y * sinX + z1 * cosX
  return { x1, y2, z2 }
}

/** Applies pointer drag deltas so the front surface tracks the hand 1:1. */
export function applyGlobeDrag(rotY: number, rotX: number, dx: number, dy: number) {
  return {
    rotY: rotY - dx * 0.0085,
    velY: -dx * 0.18,
    rotX: Math.max(-1.05, Math.min(1.05, rotX - dy * 0.007)),
  }
}

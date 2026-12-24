/** Material colours of the card posters, the same values the web posters use. */
export const VINYL = {
  room: '#F3EFE6',
  deck: ['#E7E3DA', '#D9D4C9'],
  disc: '#141414',
  label: '#D94E28',
  hole: '#E7E3DA',
  pivot: ['#C6C1B7', '#9C978D'],
  arm: '#F4F2EC',
  head: '#1D1C1A',
} as const
export const RULER = {
  room: '#E9E8E3',
  digits: '#141413',
  unit: '#71706A',
  body: ['#F7F6F2', '#DFDDD6'],
  tick: '#181817',
  needle: '#D9381E',
} as const
export const PAPER = {
  room: '#E4E2DC',
  sheet: '#FCFBF8',
  fold: '#F2F0EA',
  note: '#827E75',
  body: '#3F3D38',
  ink: '#161513',
} as const
export const VAULT = {
  room: '#111113',
  body: '#17171A',
  idle: '#7C7C86',
  text: '#F4F4F6',
  prefix: '#8C8C98',
  key: '#242429',
} as const
export const FLAP = { room: '#1A1918', board: '#111110', tile: '#232220', text: '#F4F1EA' } as const
export const CANDLE = {
  room: '#0E1013',
  board: '#0B0D10',
  text: '#F4F4F6',
  price: '#717680',
  up: '#22C55E',
  down: '#EF4444',
  average: '#F59E0B',
} as const
export const METAL = {
  room: '#141519',
  body: ['#24262C', '#131418', '#20232B'],
  text: '#F1F2F5',
  soft: '#9398A6',
  chip: ['#E7D09C', '#B5924C', '#F1DEA9'],
} as const
export const PLAIN = {
  room: '#111216',
  body: '#16171D',
  label: '#111217',
  soft: '#8D909C',
  text: '#D4D4DC',
} as const
export const EARTH = {
  room: '#080A12',
  ball: ['#171D2C', '#0C0F18', '#06070D'],
  sand: '#EAB354',
  spark: '#FEF08A',
  rim: '#FCD34D',
} as const
export const CUBE = { room: '#0F1016', violet: '#C4B5FD', white: '#F4F4F8' } as const
export const POND = {
  water: ['#08151F', '#0E222E'],
  ring: '#BAE6FD',
  stones: ['#1A2B34', '#24343C'],
} as const
export const INK = {
  room: '#04050D',
  left: ['#2440E8', '#101E78'],
  right: ['#4D64FF', '#16268C'],
  sheen: '#A5B4FC',
} as const
export const CURTAIN = {
  room: '#0F1117',
  mono: ['#3B3D44', '#71747C', '#1E2026'],
  color: ['#1F568E', '#E28755', '#143757'],
} as const
export const OTP = { room: '#0F1016', tray: '#171923', cell: '#0E1017' } as const
export const TACTILE = {
  room: '#121319',
  green: '#122620',
  thumb: ['#F5F5F7', '#C7CAD4'],
  rocker: '#1B1D26',
  indigo: '#121629',
  indigoThumb: '#C7D2FE',
  red: '#2A1218',
} as const
export const BUTTONS = {
  room: '#0F1016',
  cnc: ['#2B2E3A', '#1B1D26'],
  base: '#06070B',
  beam: '#151620',
  roll: '#F4F4F6',
  rollText: '#101116',
} as const
export const KNOB = {
  room: '#0F1016',
  lit: '#F59E0B',
  off: '#323644',
  metal: ['#323542', '#1B1D25', '#474C5E', '#1D1F28', '#323542'],
  cap: '#181A22',
} as const
export const HOLD = { room: '#0F1016', body: '#181A24' } as const
export const BOOK = { room: '#0C0E14', body: '#12151F' } as const
export const FILES = {
  room: '#0F1016',
  back: '#122036',
  middle: '#EFEAE0',
  front: '#191B26',
} as const
export const GLASS = { room: '#0D0F14', cold: '#7DD3FC', warm: '#FB923C' } as const
/** Tailwind steps the posters use on top of the shared scale. */
export { ROSE } from '../../../theme/scale'
export const AMBER = { 400: '#FBBF24' } as const
export const TINT = { indigo: '#818CF8', emerald: '#10B981' } as const

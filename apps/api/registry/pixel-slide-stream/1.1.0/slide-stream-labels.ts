/**
 * Label contract and default-deck caption resolver for PixelSlideStream.
 */
import { DEFAULT_SLIDE_CARDS, type PixelSlideCard } from './slide-stream-math'

export interface PixelSlideStreamLabels {
  stageLabel: string
  heading: string
  pause: string
  play: string
  speedSlow: string
  speedNormal: string
  speedFast: string
  speedUnit?: string
  speedLabel?: string
  hint?: string
  cardAmberRidgeTitle?: string
  cardAmberRidgeSubtitle?: string
  cardBlueHorizonTitle?: string
  cardBlueHorizonSubtitle?: string
  cardRoseCanyonTitle?: string
  cardRoseCanyonSubtitle?: string
  cardJadeValleyTitle?: string
  cardJadeValleySubtitle?: string
  cardVioletDunesTitle?: string
  cardVioletDunesSubtitle?: string
}

export const DEFAULT_LABELS: PixelSlideStreamLabels = {
  stageLabel: 'Right-to-left landscape print strip with square pixel assembly and dissolve edges',
  heading: 'Editorial Prints',
  pause: 'Pause',
  play: 'Play',
  speedSlow: '0.6x',
  speedNormal: '1.0x',
  speedFast: '1.5x',
  speedUnit: 'px/s',
  speedLabel: 'Playback speed',
}

export function isDefaultCardDeck(cards: readonly PixelSlideCard[]): boolean {
  return cards === DEFAULT_SLIDE_CARDS
}

export function resolveSlideCardText(
  card: PixelSlideCard,
  useDefaultCaptions: boolean,
  m: PixelSlideStreamLabels,
): { title: string; subtitle: string } {
  if (!useDefaultCaptions) return { title: card.title, subtitle: card.subtitle }
  switch (card.id) {
    case 'amber-ridge':
      return {
        title: m.cardAmberRidgeTitle ?? card.title,
        subtitle: m.cardAmberRidgeSubtitle ?? card.subtitle,
      }
    case 'blue-horizon':
      return {
        title: m.cardBlueHorizonTitle ?? card.title,
        subtitle: m.cardBlueHorizonSubtitle ?? card.subtitle,
      }
    case 'rose-canyon':
      return {
        title: m.cardRoseCanyonTitle ?? card.title,
        subtitle: m.cardRoseCanyonSubtitle ?? card.subtitle,
      }
    case 'jade-valley':
      return {
        title: m.cardJadeValleyTitle ?? card.title,
        subtitle: m.cardJadeValleySubtitle ?? card.subtitle,
      }
    case 'violet-dunes':
      return {
        title: m.cardVioletDunesTitle ?? card.title,
        subtitle: m.cardVioletDunesSubtitle ?? card.subtitle,
      }
    default:
      return { title: card.title, subtitle: card.subtitle }
  }
}

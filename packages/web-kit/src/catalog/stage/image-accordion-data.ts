/** Same shape as the items of the Image Accordion component. */
type ImageAccordionSample = { name: string; src: string; alt: string }

export const IMAGE_ACCORDION_SAMPLES: readonly ImageAccordionSample[] = [
  {
    name: 'Misty Pines',
    src: '/demo/image-accordion/violet-dunes.webp',
    alt: 'Evergreen pine ridge fading into cool morning fog',
  },
  {
    name: 'Alpine Ridge',
    src: '/demo/image-accordion/amber-ridge.webp',
    alt: 'Snow-capped mountain peaks rising above a broad glacial valley',
  },
  {
    name: 'Timberline Dusk',
    src: '/demo/image-accordion/jade-valley.webp',
    alt: 'Golden sun setting behind dark spruce silhouettes and an alpine lake',
  },
  {
    name: 'Pastel Horizon',
    src: '/demo/image-accordion/blue-horizon.webp',
    alt: 'Soft pastel sunrise waves rolling across a calm turquoise shore',
  },
  {
    name: 'Rose Canyon',
    src: '/demo/image-accordion/rose-canyon.webp',
    alt: 'Sunbeam illuminating sculpted terracotta sandstone canyon walls',
  },
]

export function getImageAccordionSamples(): readonly ImageAccordionSample[] {
  return IMAGE_ACCORDION_SAMPLES
}

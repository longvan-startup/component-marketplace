import { getImageAccordionSamples } from '@marketplace/web-kit/catalog/stage/image-accordion-data'
import { ImageAccordionRuntime } from '../../../../features/demo/image-accordion-runtime'

export default function ImageAccordionRuntimePage() {
  return <ImageAccordionRuntime items={getImageAccordionSamples()} />
}

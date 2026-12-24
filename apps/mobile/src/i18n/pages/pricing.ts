/** Pricing page. Same copy as the web. */
import { pricingEn } from './pricing/en'
import { planState } from './pricing/plan-state'
import { pricingVi } from './pricing/vi'

export const pricingCopy = {
  vi: { ...pricingVi, ...planState.vi },
  en: { ...pricingEn, ...planState.en },
}

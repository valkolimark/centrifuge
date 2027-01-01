import type { PhotoKey } from './equipment'

export type Illustration =
  | 'home'
  | 'disc-stack'
  | 'peeler'
  | 'pusher'
  | 'basket'
  | 'vertical-basket'
  | 'three-phase'
export type Showcase = { image: PhotoKey; model: Illustration; lead: string }

export const industryShowcases: Record<string, Showcase> = {
  rendering: {
    model: 'three-phase',
    image: 'sharples-decanter',
    lead: 'Keep fat, water and solids separating cleanly with service for decanters on continuous rendering lines.',
  },
  'wastewater-treatment': {
    model: 'home',
    image: 'centrisys-bowl',
    lead: 'Restore sludge thickening and dewatering performance with bowl, scroll and drive repairs for municipal and industrial plants.',
  },
  chemical: {
    model: 'pusher',
    image: 'krauss-maffei-pusher',
    lead: 'Recover crystals and polymers with reliable filtration. We repair screens, baskets and discharge systems on chemical processing lines.',
  },
  'food-beverage': {
    model: 'disc-stack',
    image: 'separator-skid',
    lead: 'Keep product moving through clarification, polishing and solids recovery with service for separators and decanters.',
  },
  dairy: {
    model: 'disc-stack',
    image: 'westfalia-separator',
    lead: 'Keep cream separation and milk clarification running smoothly with service for high-speed separator bowls, disc stacks and drives.',
  },
  'oil-gas': {
    model: 'three-phase',
    image: 'hayes-decanter',
    lead: 'Get help with abrasive wear, vibration and solids carryover in drilling mud, produced water and slop oil applications.',
  },
  pharmaceutical: {
    model: 'peeler',
    image: 'krauss-maffei-peeler',
    lead: 'Restore seals, product-contact surfaces and discharge systems on the centrifuges you use to isolate, wash and dewater pharmaceutical ingredients.',
  },
  'mining-manufacturing': {
    model: 'home',
    image: 'andritz-decanter',
    lead: 'Restore wear surfaces and rotating assemblies on machines that dewater minerals, tailings and manufacturing byproducts.',
  },
}

export const usedShowcases: Record<
  string,
  Showcase & { types: string[]; gallery: PhotoKey[]; alternate?: Illustration }
> = {
  'decanter-centrifuges': {
    types: ['decanter'],
    gallery: ['decanter-rebuild', 'scroll-conveyor', 'hayes-decanter'],
    model: 'home',
    alternate: 'three-phase',
    image: 'flottweg-decanter',
    lead: 'Find a solid-bowl decanter for continuous separation. Compare machines by manufacturer and model, then tell us your feed rate and solids load.',
  },
  'basket-centrifuges': {
    types: ['basket'],
    gallery: ['tolhurst-basket', 'perforated-basket', 'basket-pair'],
    model: 'vertical-basket',
    alternate: 'basket',
    image: 'basket-pair',
    lead: 'Compare used basket centrifuges for batch filtration and dewatering. We can help match basket size and discharge style to your process.',
  },
  'disc-stack-separators': {
    types: ['disc-stack'],
    gallery: ['separator-skid', 'separator-parts', 'westfalia-separator'],
    model: 'disc-stack',
    image: 'disc-separator',
    lead: 'Find a high-speed separator for clarification, purification or concentration. Share your product and target flow rate for help choosing a model.',
  },
  'pusher-peeler-centrifuges': {
    types: ['pusher', 'peeler'],
    gallery: ['open-peeler', 'pusher-screen', 'heinkel-filter'],
    model: 'pusher',
    alternate: 'peeler',
    image: 'krauss-maffei-pusher',
    lead: 'Compare continuous pusher and batch peeler machines for your feed, washing requirements and cake discharge method.',
  },
}

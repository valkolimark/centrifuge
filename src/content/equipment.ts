import { slideNames } from '@/components/machines/names'
import photos from './shop-photos.json'

export type PhotoKey = keyof typeof photos
export type ShopPhoto = (typeof photos)[PhotoKey]
export const photo = (key: PhotoKey) => photos[key]

const service = (slug: string) => '/services/' + slug + '/'
const general = service('centrifuge-repair')
const filters = service('pusher-peeler-centrifuge-repair')
export const categories = {
  decanter: {
    label: 'Decanter',
    service: service('decanter-centrifuge-repair'),
    spin: 0,
    used: 'decanter-centrifuges',
  },
  'disc-stack': {
    label: 'Disc stack',
    service: service('disc-stack-centrifuge-repair'),
    spin: 1,
    used: 'disc-stack-separators',
  },
  basket: {
    label: 'Vertical basket',
    service: service('basket-centrifuge-repair'),
    spin: 7,
    used: 'basket-centrifuges',
  },
  peeler: {
    label: 'Horizontal peeler',
    service: filters,
    spin: 4,
    used: 'pusher-peeler-centrifuges',
  },
  pusher: {
    label: 'Pusher',
    service: filters,
    spin: 5,
    used: 'pusher-peeler-centrifuges',
  },
  tubular: { label: 'Tubular bowl', service: general, spin: null, used: null },
  inverting: { label: 'Inverting filter', service: general, spin: null, used: null },
  scroll: { label: 'Screen scroll', service: general, spin: null, used: null },
  extractor: { label: 'Centrifugal extractor', service: general, spin: null, used: null },
  vertical: { label: 'Vertical solid bowl', service: general, spin: null, used: null },
  vibratory: { label: 'Vibrating basket', service: general, spin: null, used: null },
  lab: { label: 'Laboratory rotor', service: '/contact-cw/', spin: null, used: null },
} as const
export type Family = keyof typeof categories

export type Equipment = {
  kind: Family
  image: PhotoKey
  detailImage?: PhotoKey
  series: string
  detail: string
  context: 'archive' | 'example' | 'shop' | 'component'
  threePhase: boolean
}
export type Profile = {
  introduction: string
  equipment: Equipment[]
  gallery: PhotoKey[]
}

// Series distinguish equipment on a nameplate. They are not a warranty of parts availability.
// 'example' is a comparable design. 'shop' shows a component or a process only.
export function machine(
  kind: Family,
  image: PhotoKey,
  series: string,
  detail: string,
  context: Equipment['context'] = 'archive',
  threePhase = false,
): Equipment {
  return { kind, image, series, detail, context, threePhase }
}

export function profile(
  introduction: string,
  equipment: Equipment[],
  ...gallery: PhotoKey[]
): Profile {
  return { introduction, equipment, gallery }
}

export const imagePrefix: Record<Equipment['context'], string> = {
  archive: '',
  example: 'Family example · ',
  shop: 'Shop detail only · ',
  component: 'Component only · ',
}

export function viewerChoice(item: Equipment) {
  const family = categories[item.kind]
  const spin = family.spin
  const inside = spin == null ? null : slideNames[spin]
  const { src, width, height, alt, caption } = photo(item.image)
  return {
    label: family.label,
    service: family.service,
    kind: item.kind,
    spin,
    inside,
    image: { src, width, height, alt, caption: imagePrefix[item.context] + caption },
    context: item.context,
    series: item.series,
  }
}

export const servicePhotos: Record<string, PhotoKey[]> = {
  'centrifuge-repair': ['workshop-repair', 'open-decanter', 'centrifuge-inspection'],
  'centrifuge-rebuilds': [
    'decanter-rebuild',
    'rebuilt-scroll',
    'decanter-bowl',
    'rotor-inspection',
  ],
  'decanter-centrifuge-repair': [
    'open-decanter',
    'scroll-conveyor',
    'drive-flange',
    'rotor-test',
  ],
  'basket-centrifuge-repair': ['basket-pair', 'perforated-basket', 'tolhurst-basket'],
  'disc-stack-centrifuge-repair': [
    'separator-skid',
    'centrifuge-inspection',
    'westfalia-separator',
  ],
  'pusher-peeler-centrifuge-repair': [
    'krauss-maffei-pusher',
    'open-peeler',
    'heinkel-filter',
  ],
  'field-service': [
    'field-installation',
    'drive-inspection',
    'separator-skid',
    'sharples-rotor',
  ],
  'preventive-maintenance': [
    'drive-inspection',
    'open-decanter',
    'roller-bearings',
    'separator-parts',
  ],
  'centrifuge-inspections': [
    'centrifuge-inspection',
    'perforated-basket',
    'alfa-bowl-inspection',
    'open-decanter',
  ],
  'balancing-testing': [
    'rotor-test',
    'decanter-bowl',
    'rotor-inspection',
    'decanter-rebuild',
  ],
  'parts-fabrication': [
    'shop-welding',
    'machined-shafts',
    'scroll-conveyor',
    'open-decanter',
  ],
  'gearbox-repair': ['drive-flange', 'gear-train', 'roller-bearings', 'open-decanter'],
  'centrifuge-rentals': [
    'decanter-skid',
    'separator-skid',
    'flottweg-decanter',
    'field-installation',
  ],
  'emergency-centrifuge-service': [
    'workshop-repair',
    'sharples-rotor',
    'decanter-rebuild',
  ],
}

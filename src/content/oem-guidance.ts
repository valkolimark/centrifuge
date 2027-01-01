import type { Brand } from '@/lib/site'
import { categories, type Family, type Profile } from './equipment'

// Keep the complete nameplate first and use only series shown in the guide.
const highlights: Record<string, [string, string]> = {
  'Alfa Laval': [
    'Alfa Laval Centrifuge Repair | Decanters & Disc Stacks',
    'Alfa Laval repair for ALDEC G2 and NX 314 decanters, MAB and BRPX 417 disc stack separators. Compare models and request an independent inspection.',
  ],
  'GEA Westfalia': [
    'GEA Westfalia Centrifuge Repair | Separators & Decanters',
    'GEA Westfalia centrifuge repair for HSA 200 and OSE separators and UCD decanters. Identify your bowl, spindle or scroll and request a quote.',
  ],
  Sharples: [
    'Sharples Centrifuge Repair | P-3400, P-5400 & Mark III',
    'Sharples P-3400 and P-5400 decanter repair, Mark III basket service and legacy tubular bowl identification. Find the plate details needed for an estimate.',
  ],
  Andritz: [
    'Andritz Centrifuge Repair | D Series, HZ, SZ & VZU',
    'Compare Andritz D5LL decanters, HZ peelers, SZ pushers, VZU baskets and disc stack separators. Review common wear points before requesting a repair.',
  ],
  Flottweg: [
    'Flottweg Centrifuge Repair | Decanters & Separators',
    'Flottweg Z series, C series and Tricanter decanter repair and AC series separator service. See how to identify your machine and request an inspection.',
  ],
  Heinkel: [
    'Heinkel Centrifuge Repair | Peelers & Inverting Filters',
    'Identify Heinkel HF-600.1 inverting filters, horizontal peelers and vertical baskets. Find the discharge and drive details needed for a repair quote.',
  ],
  'Krauss-Maffei': [
    'Krauss-Maffei Centrifuge Repair | HZ Peelers & SZ Pushers',
    'Compare Krauss-Maffei HZ 125 and HZ 630 peelers with SZ 21 and SZ 40 pushers. Send the full model and discharge details for an independent repair quote.',
  ],
  Bird: [
    'Bird Centrifuge Repair | HB-2500, HB & CB Decanters',
    'Bird HB-2500 and CB series decanter repair. Identify your solid bowl machine and share the model, drive details and symptoms for a service estimate.',
  ],
  Centrisys: [
    'Centrisys Centrifuge Repair | CS & THK Series',
    'Centrisys CS and THK series service. Identify your decanter and describe changes in solids, liquid clarity or drive load for a repair estimate.',
  ],
  FLSmidth: [
    'FLSmidth Centrifuge Repair | DMI, HFC & VM Series',
    'Compare FLSmidth DMI 1860 decanters, HFC 1300 screen scrolls and VM vibrating baskets. Identify the drive and screen for a repair assessment.',
  ],
  Contrubex: [
    'Contrubex | CONTURBEX Screen Scroll Centrifuge Repair',
    'Identify a CONTURBEX worm screen centrifuge, sometimes written Contrubex. See what changes in moisture or fines recovery mean for a service inspection.',
  ],
}
export function machineName(name: string) {
  return /centrifuge$/i.test(name) ? name : name + ' centrifuge'
}

export function profileTitle(name: string, profile: Profile, guide?: Brand['guide']) {
  if (guide === 'system') return name + ' | Skid and Separator Identification'
  if (profile.equipment[0].kind === 'lab')
    return name + ' Centrifuge Identification & Service'
  if (highlights[name]) return highlights[name][0]
  const family =
    profile.equipment.length === 1 && !/centrifuge$/i.test(name)
      ? categories[profile.equipment[0].kind].label
      : ''
  const subject = machineName(name).replace(/ centrifuge$/, ' Centrifuge') + ' Repair'
  const detail = family
    ? ' | ' + family.replace(/\b\w/g, (c) => c.toUpperCase())
    : ' & Rebuilds'
  return subject.length + detail.length <= 60 ? subject + detail : subject
}

const inspection: Record<Family, string> = {
  decanter:
    'Compare wear on both sides of the scroll flights, at the feed zone and at the bowl outlets. The inspection also covers bearing fits and the differential drive. A change in feed can affect dryness even when the rotating assembly is sound.',
  'disc-stack':
    'The bowl and disc pack are checked for buildup, wear and damage to sealing surfaces. The discharge mechanism depends on the bowl type. A nozzle bowl and a self-cleaning bowl have different discharge parts.',
  basket:
    'The inspection covers the basket wall, rim, hub and supports. A vibration that appears during filling can point to uneven loading, while a persistent change can warrant checking spindle runout, bearings and suspension.',
  pusher:
    'The screen retains the solids while the pusher advances them. Worn screen slots can lose fines. Interrupted cake travel calls for a review of the stroke mechanism, plate and feed distribution.',
  peeler:
    'The inspection covers the cutting edge, arm, travel mechanism and basket lining. The width and location of residual cake help distinguish uneven blade travel from a filtration problem.',
  inverting:
    'The filter medium turns inside out to release the cake. Inspection follows the cloth attachment, support basket and moving shaft through the discharge and return sequence.',
  scroll:
    'Screen condition, slot opening and wear along the worm flights influence product recovery. The worm and screen need to be evaluated together to assess the clearance along their length.',
  tubular:
    'A narrow tube holds the separated solids. The shop identifies the bowl and its specific supports before assessing wear, surface condition and the drive connection.',
  extractor:
    'The review covers the rotor, shaft supports, seals and liquid passages. A change in one outlet can also follow a change in the relative flow of the two feed liquids.',
  vertical:
    'A solid bowl collects settled material against its wall. The inspection depends on how the design releases solids, including the liner, scraper or automatic cleaning system where fitted.',
  vibratory:
    'The shop needs to distinguish the rotation drive from the mechanism that vibrates the basket. The equipment record, bearing housing numbers, screen condition and any change in material travel help identify which assembly needs inspection.',
  lab: 'The team needs the instrument model, the rotor designation and a description of the application to confirm whether it can accept the work. Confirm the service scope before shipping a laboratory unit.',
}

export function equipmentFaqs(name: string, profile: Profile, guide?: Brand['guide']) {
  if (guide === 'system') {
    return [
      {
        question: 'Which nameplate identifies the separator on my ' + name + ' skid?',
        answer:
          'The skid plate identifies the complete package. The separate plate on the centrifuge identifies its manufacturer, model and serial number. Include both in your inquiry.',
      },
      {
        question: 'What if I can only read the skid number?',
        answer:
          'Send the skid number, a full view of the equipment and any parts list or manual that came with the package. The service team can review these records to help identify the separator before quoting parts.',
      },
    ]
  }
  const { equipment } = profile
  const questions = equipment.map(({ kind }) => ({
    question:
      kind === 'lab'
        ? 'Can I send my ' + name + ' laboratory centrifuge for service?'
        : 'What does the ' +
          name +
          ' ' +
          categories[kind].label.toLowerCase() +
          ' inspection cover?',
    answer: inspection[kind],
  }))
  return [
    ...questions,
    {
      question: 'What information identifies my ' + name + ' machine?',
      answer:
        'Send a photo of the complete nameplate, including the model suffix and serial number. ' +
        'Useful markings and design clues include ' +
        equipment.map((m) => m.series.replaceAll(' · ', ', ')).join(', ') +
        '. ' +
        'Include a full view of the machine and any separate rotor or drive plate so the team can confirm the configuration.',
    },
    ...(equipment[0].kind === 'lab'
      ? []
      : [
          {
            question: 'How do I get a repair estimate for my ' + machineName(name) + '?',
            answer:
              'Send the equipment details, location, process material and symptoms through the service form. Centrifuge World can discuss field service or a shop inspection in Houston or the Chicago area. An inspection report identifies the work and parts needed for your approval.',
          },
        ]),
  ]
}

export function profileDescription(
  name: string,
  profile: Profile,
  guide?: Brand['guide'],
) {
  if (highlights[name]) return highlights[name][1]
  if (guide === 'system')
    return (
      'Identify the separator on your ' +
      name +
      ' oil purification skid. Find the two equipment plates needed to check service availability.'
    )
  if (profile.equipment[0].kind === 'lab') {
    const model = profile.equipment[0].series.split(' · ')[0]
    return (
      name +
      ' centrifuge identification for ' +
      model +
      '. Find the rotor and instrument details needed to check service availability.'
    )
  }
  const plural: Record<Family, string> = {
    decanter: 'decanters',
    'disc-stack': 'disc stack separators',
    basket: 'vertical baskets',
    peeler: 'horizontal peelers',
    pusher: 'pushers',
    extractor: 'centrifugal extractors',
    vertical: 'solid bowls',
    lab: 'laboratory rotors',
    vibratory: 'vibrating baskets',
    inverting: 'inverting filters',
    tubular: 'tubular bowls',
    scroll: 'screen scrolls',
  }
  const list = new Intl.ListFormat('en-US').format(
    profile.equipment.map(({ kind }) => plural[kind]),
  )
  const lead = machineName(name) + ' repair for ' + list + '.'
  const series = profile.equipment
    .map((m) => m.series.split(' · ')[0])
    .filter((m) => /\d/.test(m))
  const tail = series.length
    ? ' Find ' +
      new Intl.ListFormat('en-US').format(series) +
      ' identification details and request a quote.'
    : ' Identify your model and see what to include in a service request.'
  if (lead.length + tail.length <= 155) return lead + tail
  return lead.length <= 126 ? lead + ' Request a repair quote.' : lead
}

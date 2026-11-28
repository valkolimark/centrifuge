// Long-form content for the repair service pages (centrifuge, basket, disc stack,
// pusher and peeler). The CMS-backed fields (title, H1, answer box, intro,
// capabilities, FAQs, SEO) still come from the Payload `services` doc; this file
// adds the sections the block template has no fields for: hero proof points and
// media, a symptom guide, technical sections, industries, brands, and the quote
// checklist.
//
// Rules this file follows (CLAUDE.md):
//  - No invented statistics, turnaround times, prices, certifications, or clients.
//    Machine behavior is described in general engineering terms only.
//  - Brand names are never typed here. `brands.slugs` are resolved to names through
//    data/oem-brands.json, and industries through data/navigation.json.
//  - Phone numbers are never typed here.

export interface ServiceImage {
  src: string
  alt: string
  width: number
  height: number
}

export interface SymptomRow {
  symptom: string
  cause: string
  action: string
}

export interface ServiceSection {
  heading: string
  body: string[]
  /** Optional bullet list rendered after the paragraphs. */
  list?: { term: string; detail: string }[]
  links?: { label: string; href: string }[]
  figure?: ServiceImage & { caption: string }
}

export type HeroMedia =
  | { kind: 'video'; videoId: string; title: string; caption: string }
  | { kind: 'image'; image: ServiceImage; caption: string }

export interface ServicePageExtras {
  heroEyebrow: string
  heroPoints: string[]
  heroMedia?: HeroMedia
  /** Replaces the page's default lower video (false hides it, e.g. when the hero carries it). */
  lowerVideo?: { videoId: string; title: string; heading: string } | false
  symptoms: { heading: string; intro: string; rows: SymptomRow[] }
  midCta: { heading: string; body: string }
  sections: ServiceSection[]
  beforeAfter?: { heading: string; intro: string; before: ServiceImage; after: ServiceImage }
  industries: {
    heading: string
    intro: string
    /** Industry slugs from data/navigation.json, each with how this machine is used there. */
    items: { slug: string; detail: string }[]
    /** Further industry slugs, linked without a description. */
    also?: string[]
    note: string
  }
  brands: { heading: string; intro: string; slugs: string[] }
  /** `equipment` preselects the form's equipment type (a value from EQUIPMENT_OPTIONS in lib/forms/config). */
  quote: { heading: string; intro: string; checklist: string[]; equipment?: string }
  closingCta: { heading: string; body: string }
}

const IMG = '/images/services'

export const SERVICE_PAGE_EXTRAS: Record<string, ServicePageExtras> = {
  // ── Centrifuge Repair (hub) ─────────────────────────────────
  'centrifuge-repair': {
    heroEyebrow: 'Industrial centrifuge repair',
    heroPoints: [
      'Every brand and model, including machines the manufacturer no longer supports',
      'Decanter, basket, disc stack, pusher, and peeler centrifuges',
      'In-house machining, dynamic balancing, and a test run before return',
    ],
    heroMedia: {
      kind: 'video',
      videoId: 'QWFCZQzj2CQ',
      title: 'Centrifuge Repair — Fly Through',
      caption: 'Fly through the Centrifuge World repair shop.',
    },
    lowerVideo: { videoId: 'khdHSyO8AxU', title: 'Centrifuge.com Short Shop Tour', heading: 'Take a short tour of the shop' },
    symptoms: {
      heading: 'Signs a centrifuge needs repair',
      intro:
        'Most failures give warning. These are the symptoms maintenance teams call us about most often, what usually causes them, and what we do about it.',
      rows: [
        {
          symptom: 'New or rising vibration',
          cause: 'A rotating assembly out of balance from uneven wear or product buildup, worn bearings, or tired isolators.',
          action: 'Clean and inspect the rotating parts, measure runout, replace bearings, and rebalance the assembly.',
        },
        {
          symptom: 'Bearing noise or heat',
          cause: 'Bearings near the end of their life, a lubrication problem, or worn shaft journals and housing fits.',
          action: 'Replace the bearings and seals and restore the journals and housings to the correct fit.',
        },
        {
          symptom: 'Wet solids or cloudy liquid',
          cause: 'Worn scroll flights, screens, or discs, a wrong differential or pond setting, or a feed that has changed.',
          action: 'Measure wear against the original profile, restore the wear surfaces, and confirm the settings.',
        },
        {
          symptom: 'Rising amps, torque, or overload trips',
          cause: 'Solids packing in the bowl, gearbox wear, or drag from a failing bearing.',
          action: 'Inspect the conveying path and gearbox and correct the cause before it becomes a seized machine.',
        },
        {
          symptom: 'Oil or product leaks',
          cause: 'Worn seals and gaskets, or sealing surfaces grooved by wear and corrosion.',
          action: 'Reseal the machine and restore the sealing surfaces so the new seals last.',
        },
        {
          symptom: 'Slow to reach speed or will not hold it',
          cause: 'Belt slip, a worn clutch or fluid coupling, a dragging brake, or a motor or drive fault.',
          action: 'Test the drive train from motor to rotor and repair the component that is losing the speed.',
        },
      ],
    },
    midCta: {
      heading: 'Seeing one of these on your machine?',
      body: 'Tell us the brand, the model, and what the machine is doing. We will tell you what it likely needs and what happens next.',
    },
    sections: [
      {
        heading: 'One repair shop for every brand and model',
        body: [
          'Centrifuge World is an independent repair and rebuild specialist. We are not tied to one manufacturer, so we repair the machine you own, whatever nameplate is on it. That covers current production models, machines that are decades old, and brands that have been merged, renamed, or discontinued.',
          'When a manufacturer no longer supports a model, or quotes a parts lead time your production cannot absorb, we reverse-engineer the part and machine it in our own shop. For a plant with a mixed fleet, that means one vendor, one process, and one set of repair records for every centrifuge on site.',
        ],
        links: [
          { label: 'All brands we service', href: '/brands/' },
          { label: 'Parts and fabrication', href: '/services/parts-fabrication/' },
        ],
      },
      {
        heading: 'Every centrifuge type, repaired by people who know the differences',
        body: [
          'A decanter, a basket, and a disc stack separator fail in different ways and need different work. We repair all of them, and we scope each job around how that machine type actually wears.',
        ],
        list: [
          { term: 'Decanter centrifuges', detail: 'Scroll flight and tile wear, bowl and feed zone erosion, gearbox and back-drive wear, and main bearing failures.' },
          { term: 'Basket centrifuges', detail: 'Basket corrosion and cracking, spindle and bearing wear, plow and unloader problems, and suspension wear.' },
          { term: 'Disc stack separators', detail: 'Bowl erosion, fouled or worn discs, self-cleaning mechanism faults, and high-speed spindle and gear wear.' },
          { term: 'Pusher and peeler centrifuges', detail: 'Hydraulic pusher drive wear, screen and basket wear, and peeler knife and actuator problems.' },
          { term: 'Gearboxes and drives', detail: 'Planetary and cyclo gearboxes, back-drives, clutches, couplings, and motors.' },
        ],
        links: [
          { label: 'Decanter repair', href: '/services/decanter-centrifuge-repair/' },
          { label: 'Basket repair', href: '/services/basket-centrifuge-repair/' },
          { label: 'Disc stack repair', href: '/services/disc-stack-centrifuge-repair/' },
          { label: 'Pusher and peeler repair', href: '/services/pusher-peeler-centrifuge-repair/' },
          { label: 'Gearbox repair', href: '/services/gearbox-repair/' },
        ],
      },
      {
        heading: 'Repair, rebuild, or replace',
        body: [
          'A repair corrects a specific failure on a machine that is otherwise sound. A rebuild is a full teardown that restores every worn system at once. Replacement makes sense when a machine is undersized, unsafe, or beyond economical repair.',
          'We do not ask you to guess which one you need. The inspection establishes the true condition of the machine, and the quote lays out the options so you can weigh cost against downtime and remaining service life.',
        ],
        links: [
          { label: 'Repair vs. rebuild vs. replace', href: '/resources/how-it-works/repair-vs-replace-vs-rebuild/' },
          { label: 'Centrifuge rebuilds', href: '/services/centrifuge-rebuilds/' },
          { label: 'Inspections', href: '/services/centrifuge-inspections/' },
        ],
      },
      {
        heading: 'In our shop or at your plant',
        body: [
          'Most repairs come to one of our three facilities, in the Houston area and the Chicago area, where we have the machine tools, balancing equipment, and test stands to do the work completely. Send the whole machine or only the rotating assembly.',
          'When the machine cannot leave, our field technicians come to you for on-site inspection, vibration analysis, repair, and installation and startup support. If production is stopped, the emergency line is answered around the clock.',
        ],
        links: [
          { label: 'Field service', href: '/services/field-service/' },
          { label: 'Emergency service', href: '/services/emergency-centrifuge-service/' },
          { label: 'Locations', href: '/locations/' },
        ],
      },
    ],
    industries: {
      heading: 'Centrifuge repair for every industry',
      intro:
        'If your process runs a centrifuge, we repair it. The duty changes from one industry to the next, and so does the way the machine wears.',
      items: [
        { slug: 'rendering', detail: 'Decanters separating fat, water, and solids at high temperature, around the clock.' },
        { slug: 'wastewater-treatment', detail: 'Thickening and dewatering decanters running unattended on gritty sludge.' },
        { slug: 'chemical', detail: 'Pusher, peeler, and basket centrifuges handling corrosive slurries and crystalline product.' },
        { slug: 'food-beverage', detail: 'Disc stack separators and decanters on juice, beer, edible oil, starch, and protein.' },
        { slug: 'dairy', detail: 'High-speed cream separators and milk clarifiers on long daily runs.' },
        { slug: 'oil-gas', detail: 'Solids-control decanters on drilling mud, plus slop oil and tank-bottom recovery.' },
        { slug: 'pharmaceutical', detail: 'Peeler and basket centrifuges on active ingredients and intermediates.' },
        { slug: 'mining-manufacturing', detail: 'Decanters and pushers dewatering abrasive minerals, salts, and coal fines.' },
      ],
      note: 'Not on the list? We also repair centrifuges for ethanol and biofuels, pulp and paper, plastics and recycling, power generation, marine, and metalworking fluid systems.',
    },
    brands: {
      heading: 'We repair every brand of centrifuge',
      intro: 'These are some of the makes that come through our shop. If yours is not shown, we still service it.',
      slugs: [
        'sharples', 'alfa-laval', 'westfalia', 'andritz', 'bird', 'flottweg', 'centrisys', 'hutchison-hayes',
        'tolhurst', 'broadbent', 'western-states', 'krauss-maffei', 'heinkel', 'ferrum', 'siebtechnik',
        'derrick', 'us-centrifuge', 'tomoe', 'dorr-oliver-merco', 'rousselet-robatel',
      ],
    },
    quote: {
      heading: 'Request a centrifuge repair quote',
      intro: 'Send what you know. A nameplate photo and a description of the problem are enough to start.',
      checklist: [
        'Brand, model, and serial number (a nameplate photo works)',
        'Machine type and size',
        'What it is doing: vibration, noise, leaks, poor separation, trips',
        'What it processes and how many hours it runs',
        'Whether the machine can ship or needs a site visit',
      ],
    },
    closingCta: {
      heading: 'Get your centrifuge back in service',
      body: 'Send the machine details for an inspection-first quote, or call and talk it through with a repair specialist.',
    },
  },

  // ── Basket Centrifuge Repair ────────────────────────────────
  'basket-centrifuge-repair': {
    heroEyebrow: 'Basket centrifuge repair',
    heroPoints: [
      'Top-discharge, bottom-discharge, and peeler basket machines',
      'Perforate and imperforate baskets, manual or automatic unloading',
      'Baskets, spindles, bearings, plows, and drives rebuilt in our own shop',
    ],
    heroMedia: {
      kind: 'image',
      image: {
        src: `${IMG}/basket-centrifuge-after-rebuild.jpg`,
        alt: 'Basket centrifuge after a full rebuild, repainted and standing on the Centrifuge World shop floor',
        width: 1340,
        height: 1184,
      },
      caption: 'A basket centrifuge after a full rebuild in our shop.',
    },
    symptoms: {
      heading: 'Signs a basket centrifuge needs repair',
      intro:
        'Basket machines work in cycles, and every cycle loads the basket, the spindle, and the bearings. These are the warning signs worth acting on.',
      rows: [
        {
          symptom: 'Shaking during fill or spin-up',
          cause: 'An uneven cake from poor feed distribution or a partly blinded cloth, made worse by worn suspension links or isolators.',
          action: 'Check the feed and the filter media, renew the suspension parts, and confirm the basket itself is in balance.',
        },
        {
          symptom: 'Vibration at full speed, even when empty',
          cause: 'A basket out of balance from corrosion loss or buildup behind the liner, a bent spindle, or worn bearings.',
          action: 'Clean the basket, measure spindle runout, replace the bearings, and dynamically balance the basket.',
        },
        {
          symptom: 'Wet cake or long cycle times',
          cause: 'A blinded or worn cloth or screen, plugged perforations, or a glazed heel that will not drain.',
          action: 'Clear the perforations, replace the filter media and backing screen, and reset the heel.',
        },
        {
          symptom: 'Solids in the filtrate',
          cause: 'A torn cloth, a damaged backing screen, or a failed seal at the basket lip or bottom.',
          action: 'Replace the media and restore the sealing surfaces so solids stay in the basket.',
        },
        {
          symptom: 'Plow leaves a heavy heel or cuts the cloth',
          cause: 'A worn plow blade, loose pivots, or an actuator and stops that have drifted out of adjustment.',
          action: 'Rebuild the plow assembly and set its travel so it clears the cake without touching the media.',
        },
        {
          symptom: 'Bearing noise, heat, or grease leaks',
          cause: 'Worn bearings and seals, contaminated lubricant, or product getting into the bearing housing.',
          action: 'Rebuild the spindle and bearing housing with new bearings and seals and restored fits.',
        },
        {
          symptom: 'Slow acceleration or weak braking',
          cause: 'Belt slip, a worn clutch or fluid coupling, hydraulic drive wear, or a worn brake.',
          action: 'Test the drive and brake and repair what is costing you cycle time.',
        },
        {
          symptom: 'Cracks, pitting, or thinning in the basket',
          cause: 'Corrosion and repeated stress from thousands of cycles. This is a safety-critical condition.',
          action: 'Take the machine out of service and have the basket inspected before it runs again.',
        },
      ],
    },
    midCta: {
      heading: 'Is your basket machine showing these signs?',
      body: 'Send the brand, basket size, and symptoms. We will tell you what the machine likely needs and how to get it to us.',
    },
    sections: [
      {
        heading: 'Why basket centrifuges wear the way they do',
        body: [
          'A basket centrifuge filters in batches. It accelerates, takes a charge of slurry, spins the cake dry, slows down, and unloads, then does it again. Each cycle stresses the basket shell, and the process liquor is often corrosive. Over years of service that combination thins the shell, enlarges perforations, and can start cracks at welds and hoops.',
          'The rest of the machine absorbs the consequences. A cake that builds unevenly throws the basket out of balance, and the spindle, bearings, and suspension take that load on every cycle. That is why a basket repair starts with the condition of the basket itself and works outward.',
        ],
        links: [{ label: 'How a basket centrifuge works', href: '/resources/how-it-works/basket/' }],
      },
      {
        heading: 'Basket centrifuge types we repair',
        body: ['We repair basket centrifuges in every common configuration, from small manual machines to large automatic production units.'],
        list: [
          { term: 'Top-discharge machines', detail: 'Manual unloading by lifting out a bag or digging out the cake through the top.' },
          { term: 'Bottom-discharge machines', detail: 'A plow cuts the cake at low speed and drops it through openings in the basket bottom.' },
          { term: 'Peeler centrifuges', detail: 'Horizontal baskets that discharge with a peeler knife while the basket is still turning.' },
          { term: 'Perforate baskets', detail: 'Filtering baskets that hold a cloth or screen and build a cake you can wash and spin dry.' },
          { term: 'Imperforate baskets', detail: 'Solid-wall baskets that settle fine solids and skim clarified liquid, common on sludges.' },
          { term: 'Link-suspended and pedestal machines', detail: 'Three-column suspended, top-suspended, and rigid-base designs, belt, hydraulic, or direct driven.' },
        ],
        links: [{ label: 'Pusher and peeler repair', href: '/services/pusher-peeler-centrifuge-repair/' }],
      },
      {
        heading: 'Basket integrity and balance come first',
        body: [
          'A loaded basket at speed stores a great deal of energy, so we establish that the basket is sound before any other work is quoted. We look for cracking, corrosion, and distortion and tell you plainly whether the basket can be repaired or should be replaced.',
          'Any repair to a basket changes its balance. Every basket we work on is dynamically balanced, and the assembled machine is test-run so vibration is verified before it leaves the shop.',
        ],
        links: [
          { label: 'Balancing and testing', href: '/services/balancing-testing/' },
          { label: 'Centrifuge inspections', href: '/services/centrifuge-inspections/' },
        ],
      },
    ],
    beforeAfter: {
      heading: 'A basket centrifuge rebuild, before and after',
      intro: 'The same machine as it arrived at our shop and as it left, rebuilt and ready to install.',
      before: {
        src: `${IMG}/basket-centrifuge-before-rebuild.jpg`,
        alt: 'Worn basket centrifuge being rigged for teardown on the Centrifuge World shop floor before its rebuild',
        width: 1600,
        height: 1212,
      },
      after: {
        src: `${IMG}/basket-centrifuge-after-rebuild.jpg`,
        alt: 'The same basket centrifuge after its rebuild, reassembled and repainted',
        width: 1340,
        height: 1184,
      },
    },
    industries: {
      heading: 'Basket centrifuge repair for every industry',
      intro:
        'Basket centrifuges are chosen where cake washing, product purity, or batch control matters. We repair them wherever they run.',
      items: [
        { slug: 'chemical', detail: 'Crystals, salts, pigments, and specialty chemicals filtered and washed in batches.' },
        { slug: 'pharmaceutical', detail: 'Active ingredients and intermediates, where batch integrity and thorough cake washing matter.' },
        { slug: 'food-beverage', detail: 'Sugar, starch, and food ingredients recovered as a clean, dry cake.' },
        { slug: 'mining-manufacturing', detail: 'Metal chips and finished parts spun dry to recover coolant and oil, plus mineral salts.' },
        { slug: 'wastewater-treatment', detail: 'Imperforate basket machines dewatering sludges and metal hydroxide wastes.' },
      ],
      also: ['oil-gas', 'dairy', 'rendering'],
      note: 'Running a basket centrifuge in another sector? We service it. The machine is the same; we scope the repair around your product and duty.',
    },
    brands: {
      heading: 'Basket centrifuge brands we repair',
      intro: 'We repair every make of basket centrifuge, including machines whose manufacturers no longer support them.',
      slugs: [
        'tolhurst', 'western-states', 'broadbent', 'heinkel', 'rousselet-robatel', 'ametek', 'ketema', 'sharples',
        'atm-delaval', 'heine', 'ferrum', 'siebtechnik', 'us-centrifuge', 'sanborn', 'tema', 'andritz',
      ],
    },
    quote: {
      heading: 'Request a basket centrifuge repair quote',
      equipment: 'basket',
      intro: 'A few details let us scope the job accurately. Photos of the nameplate and the basket help the most.',
      checklist: [
        'Brand, model, and serial number',
        'Basket diameter, depth, and material if known',
        'Top or bottom discharge, and how it unloads',
        'Drive type: belt, hydraulic, or direct',
        'Symptoms, and photos of any visible damage',
      ],
    },
    closingCta: {
      heading: 'Put your basket centrifuge back to work',
      body: 'Send the machine details for an inspection-first quote, or call to talk through the problem with a repair specialist.',
    },
  },

  // ── Disc Stack Centrifuge Repair ────────────────────────────
  'disc-stack-centrifuge-repair': {
    heroEyebrow: 'Disc stack separator repair',
    heroPoints: [
      'Clarifiers, purifiers, and concentrators',
      'Solid-wall, self-cleaning, and nozzle bowls',
      'Bowls, disc stacks, spindles, and gear or belt drives rebuilt and balanced',
    ],
    heroMedia: {
      kind: 'video',
      videoId: '35uaycWvbi8',
      title: 'Westfalia MSE-500 Disc Stack Dairy Centrifuge — Bowl Balance',
      caption: 'Balancing a disc stack separator bowl in our shop.',
    },
    lowerVideo: false,
    symptoms: {
      heading: 'Signs a disc stack centrifuge needs repair',
      intro:
        'A separator usually shows a problem in the product, in the desludging cycle, or in the way it sounds and runs. These are the signs to act on.',
      rows: [
        {
          symptom: 'Vibration at operating speed',
          cause: 'Uneven sludge in the bowl, a fouled disc stack, bowl parts assembled out of position, or worn spindle bearings and buffers.',
          action: 'Clean and inspect the bowl, reassemble it to its alignment marks, renew the spindle bearings, and rebalance.',
        },
        {
          symptom: 'Poor clarification or solids carryover',
          cause: 'Fouled or eroded discs, a feed rate above what the bowl can handle, or internal seals letting feed bypass the stack.',
          action: 'Clean and inspect every disc, replace worn discs and seals, and confirm the operating settings.',
        },
        {
          symptom: 'Bowl will not close, or leaks from the sludge outlet',
          cause: 'A worn main seal ring or sliding piston seals, or an operating-water supply that is weak or blocked.',
          action: 'Rebuild the closing mechanism with new seal rings and clear and test the operating-water system.',
        },
        {
          symptom: 'Incomplete or missed desludging',
          cause: 'Low operating-water pressure, scaled water passages, worn piston seals, or a control timing fault.',
          action: 'Descale the passages, rebuild the piston and valves, and verify each discharge on the test run.',
        },
        {
          symptom: 'Slow to reach speed',
          cause: 'Worn clutch shoes or friction pads, a slipping belt, or a brake that is dragging.',
          action: 'Rebuild the clutch or belt drive and free the brake so the bowl comes up to speed in the normal time.',
        },
        {
          symptom: 'Gear noise, or metal or water in the oil',
          cause: 'A worn worm wheel and worm, failing bearings, or seals letting water into the gear housing.',
          action: 'Replace the gear set and bearings, renew the seals, and flush the gear housing.',
        },
        {
          symptom: 'Phases mixing in a purifier',
          cause: 'The wrong gravity disc for the current feed, a lost liquid seal, or a change in feed temperature or density.',
          action: 'Check the bowl setup against the feed and correct the gravity disc and sealing.',
        },
        {
          symptom: 'Erosion or pitting on the bowl',
          cause: 'Abrasive solids and corrosive product or cleaning chemistry. This is a safety-critical condition.',
          action: 'Stop the machine and have the bowl inspected before it is run again.',
        },
      ],
    },
    midCta: {
      heading: 'Is your separator showing these signs?',
      body: 'Send the brand, model, and what the separator is doing. We will tell you what it likely needs and how to get it to us.',
    },
    sections: [
      {
        heading: 'Why disc stack separators need precise work',
        body: [
          'A disc stack centrifuge separates by stacking dozens of conical discs inside a bowl that turns at several thousand revolutions per minute. The narrow gaps between discs shorten the distance a particle has to settle, which is how a compact machine clarifies a large flow. The same design leaves very little tolerance for wear, fouling, or imbalance.',
          'The bowl parts are made and balanced as a set and are assembled to alignment marks. Erosion at the bowl wall and sludge ports, corrosion from product and cleaning chemistry, worn lock ring threads, and tired spindle bearings all show up as vibration or lost separation. Repairing a separator well means measuring those parts, restoring or replacing what is out of limits, and proving the balance at the end.',
        ],
        links: [{ label: 'How a nozzle separator works', href: '/resources/how-it-works/nozzle-separator/' }],
        figure: {
          src: `${IMG}/disc-stack-separator-teardown.jpg`,
          alt: 'Small disc stack separator opened for service, with the bowl, hood, and bowl tools laid out beside it',
          width: 1600,
          height: 778,
          caption: 'A disc stack separator opened for service, with the bowl parts and bowl tools laid out.',
        },
      },
      {
        heading: 'Separator types we repair',
        body: ['We repair disc stack centrifuges across the range of bowl designs and duties.'],
        list: [
          { term: 'Clarifiers', detail: 'Remove fine solids from a single liquid, as in juice, beer, and milk clarification.' },
          { term: 'Purifiers', detail: 'Split two liquids and remove solids at the same time, as in fuel and lube oil cleaning.' },
          { term: 'Concentrators', detail: 'Separate two liquids where the heavier phase is the larger share of the feed.' },
          { term: 'Solid-wall bowls', detail: 'Hold the solids until the machine is stopped and the bowl is opened and cleaned by hand.' },
          { term: 'Self-cleaning bowls', detail: 'Open hydraulically at speed to eject the collected solids, then close and keep running.' },
          { term: 'Nozzle separators', detail: 'Discharge concentrated solids continuously through nozzles around the rim of the bowl.' },
        ],
      },
      {
        heading: 'Bowl, spindle, and drive, rebuilt as a system',
        body: [
          'The bowl is only one third of the machine. The vertical spindle carries it on an upper bearing assembly with springs or rubber buffers that let the bowl find its own axis at speed, and the drive brings it up to speed gently through a clutch or fluid coupling, by worm gear or flat belt. Wear in any one of the three shows up in the other two.',
          'We rebuild all three together: bowl, disc stack, and closing mechanism; spindle, bearings, and buffers; gear set or belt drive, clutch, and brake. The separator is then balanced and test-run so the result is verified, not assumed.',
        ],
        links: [
          { label: 'Balancing and testing', href: '/services/balancing-testing/' },
          { label: 'Parts and fabrication', href: '/services/parts-fabrication/' },
        ],
        figure: {
          src: `${IMG}/disc-stack-separators-skid.jpg`,
          alt: 'Two disc stack separators mounted on a skid with their motors, piping, valves, and control cabinet',
          width: 1600,
          height: 778,
          caption: 'Disc stack separators on a skid with their drives, piping, and controls.',
        },
      },
    ],
    industries: {
      heading: 'Disc stack centrifuge repair for every industry',
      intro:
        'Wherever fine solids or two liquids have to be separated at high flow, there is a disc stack separator. We repair them in every sector.',
      items: [
        { slug: 'dairy', detail: 'Cream separators, milk clarifiers, and bacteria-removing separators on long daily runs.' },
        { slug: 'food-beverage', detail: 'Beer, wine, juice, edible oil, yeast, starch, and protein clarification.' },
        { slug: 'pharmaceutical', detail: 'Cell harvest and fermentation broth clarification.' },
        { slug: 'oil-gas', detail: 'Fuel and lube oil purifiers, crude dehydration, and produced-water polishing.' },
        { slug: 'rendering', detail: 'Polishing separators that take the last water and fines out of tallow and fats.' },
        { slug: 'chemical', detail: 'Liquid-liquid separation, catalyst recovery, and fine solids clarification.' },
        { slug: 'mining-manufacturing', detail: 'Coolant, wash water, and hydraulic and lube oil cleaning; mineral slurry classification.' },
        { slug: 'wastewater-treatment', detail: 'Oily water treatment and sludge thickening on nozzle machines.' },
      ],
      note: 'Also in service on ships, in power plants, and in biofuel production. If it is a disc stack separator, we repair it.',
    },
    brands: {
      heading: 'Disc stack separator brands we repair',
      intro: 'We repair every make of disc stack centrifuge, from current models to machines built decades ago.',
      slugs: [
        'alfa-laval', 'westfalia', 'flottweg', 'andritz', 'atm-delaval', 'centrisys', 'carr',
        'dorr-oliver-merco', 'broadbent', 'carl-padberg', 'us-centrifuge',
      ],
    },
    quote: {
      heading: 'Request a disc stack centrifuge repair quote',
      equipment: 'disc-stack',
      intro: 'The nameplate tells us most of what we need. Add what the separator is doing and when it was last serviced.',
      checklist: [
        'Brand, model, and serial number',
        'Bowl type: solid-wall, self-cleaning, or nozzle',
        'What it separates, and the duty: clarifier, purifier, or concentrator',
        'Symptoms: vibration, carryover, bowl not closing, gear noise',
        'Hours since the last major service, if known',
      ],
    },
    closingCta: {
      heading: 'Get your separator running clean again',
      body: 'Send the separator details for an inspection-first quote, or call to talk through the problem with a repair specialist.',
    },
  },

  // ── Pusher & Peeler Centrifuge Repair ───────────────────────
  'pusher-peeler-centrifuge-repair': {
    heroEyebrow: 'Pusher and peeler centrifuge repair',
    heroPoints: [
      'Single-stage and multi-stage pusher centrifuges',
      'Horizontal and vertical peeler centrifuges',
      'Hydraulics, screens, knives, bearings, and drives rebuilt in our own shop',
    ],
    heroMedia: {
      kind: 'image',
      image: {
        src: `${IMG}/pusher-centrifuge-after-rebuild.jpg`,
        alt: 'Pusher centrifuge after a rebuild, with a polished stainless product housing and repainted drive, on a pallet ready to ship',
        width: 1348,
        height: 1018,
      },
      caption: 'A pusher centrifuge after a rebuild in our shop.',
    },
    symptoms: {
      heading: 'Signs a pusher or peeler centrifuge needs repair',
      intro:
        'Filtering centrifuges tell you what is wrong through the cake, the stroke, and the cycle. These are the signs to act on.',
      rows: [
        {
          symptom: 'Pusher stroke is short, slow, or erratic',
          cause: 'A worn hydraulic pump, leaking piston seals, a sticking reversing valve, or oil that is low, hot, or contaminated.',
          action: 'Rebuild the pusher hydraulics and confirm full stroke length and rate under load.',
        },
        {
          symptom: 'Liquid runs over the cake',
          cause: 'Blinded screens, a short stroke, or feed that is too dilute or too fast for the basket to drain.',
          action: 'Restore the screens and the stroke, then check the feed against what the machine can drain.',
        },
        {
          symptom: 'Wet cake or product lost to the filtrate',
          cause: 'Screen slots worn wide, damaged screen sections, or a slot size that no longer suits the crystal.',
          action: 'Replace the screens and restore the basket seats and retaining rings that hold them.',
        },
        {
          symptom: 'Cake buckles or conveys unevenly',
          cause: 'Grooved screens, a worn pusher plate edge, or a worn feed distributor loading the basket unevenly.',
          action: 'Renew the screens, pusher plate, and distributor so the cake moves as a uniform ring.',
        },
        {
          symptom: 'Oil in the product, or product in the oil',
          cause: 'Worn shaft seals between the process side and the hydraulic and bearing housing.',
          action: 'Replace the seals and restore the shaft surfaces they run on.',
        },
        {
          symptom: 'Peeler leaves a thick or uneven heel',
          cause: 'A worn or misadjusted peeler knife, a worn knife carrier, or a weak hydraulic actuator.',
          action: 'Rebuild the knife assembly and actuator and set the travel for a thin, even heel.',
        },
        {
          symptom: 'Peeler tears the cloth or scores the screen',
          cause: 'Knife travel set too deep, worn stops, or play in the knife mechanism.',
          action: 'Remove the play, reset the stops, and verify the knife clears the media on every cycle.',
        },
        {
          symptom: 'Vibration at operating speed',
          cause: 'Uneven feed distribution, wear or buildup in the basket, or worn main bearings.',
          action: 'Inspect the basket and bearings, correct the distribution, and rebalance the rotating assembly.',
        },
      ],
    },
    midCta: {
      heading: 'Is your pusher or peeler showing these signs?',
      body: 'Send the brand, model, and what the cake is doing. We will tell you what the machine likely needs and how to get it to us.',
    },
    sections: [
      {
        heading: 'Two filtering centrifuges, two wear patterns',
        body: [
          'Pusher and peeler centrifuges both filter a slurry through a rotating basket, but they move the cake in different ways, and each wears where its discharge mechanism does the work.',
          'A pusher is continuous. A reciprocating plate pushes the cake along the screen a short distance on every stroke, so the wear is in the screens, the pusher plate, and the hydraulic drive that makes the stroke. A peeler is a batch machine. It fills, washes, spins dry, and then cuts the cake out with a knife, so the wear is in the knife, the filter media, and the basket that carries a new load on every cycle.',
        ],
        links: [
          { label: 'How a pusher centrifuge works', href: '/resources/how-it-works/pusher/' },
          { label: 'How a peeler centrifuge works', href: '/resources/how-it-works/peeler/' },
        ],
      },
      {
        heading: 'Pusher centrifuge repair',
        body: [
          'A pusher lives or dies by its stroke. When the stroke shortens or slows, the cake stops moving as a uniform ring, the screens flood, and cake moisture climbs. We rebuild the pusher plate, push shaft, piston, cylinder, and reversing valves, and service the hydraulic pump and cooler so the stroke is restored to its designed length and rate.',
          'Screens are the other half of the job. Abrasive crystals widen the slots and groove the surface, which loses product to the filtrate and makes the cake buckle. We replace wedge-wire and slotted screens, restore the basket seats and retaining rings, and on multi-stage machines rebuild each basket stage, then balance the assembly.',
        ],
      },
      {
        heading: 'Peeler centrifuge repair',
        body: [
          'On a peeler, the knife sets the result. It has to cut close enough to leave a thin, even heel and never close enough to touch the cloth or screen. We rebuild the knife, the knife carrier, and the hydraulic actuator, remove the play from the mechanism, and reset the stops so the knife does the same thing on every cycle.',
          'Because a peeler basket takes a fresh load every batch, we also inspect the basket for corrosion and cracking, rebuild the main bearings and shaft seals, and service the discharge chute or screw. The machine is balanced and test-run before it ships.',
        ],
        links: [
          { label: 'Basket centrifuge repair', href: '/services/basket-centrifuge-repair/' },
          { label: 'Balancing and testing', href: '/services/balancing-testing/' },
        ],
      },
    ],
    beforeAfter: {
      heading: 'A pusher centrifuge rebuild, before and after',
      intro: 'The same pusher centrifuge opened up for teardown and then rebuilt, closed up, and ready to ship.',
      before: {
        src: `${IMG}/pusher-centrifuge-before-rebuild.jpg`,
        alt: 'Pusher centrifuge on a pallet with its product housing open during teardown in the Centrifuge World shop',
        width: 884,
        height: 1144,
      },
      after: {
        src: `${IMG}/pusher-centrifuge-after-rebuild.jpg`,
        alt: 'The same pusher centrifuge after its rebuild, with a polished stainless housing and repainted drive',
        width: 1348,
        height: 1018,
      },
    },
    industries: {
      heading: 'Pusher and peeler centrifuge repair for every industry',
      intro:
        'Pushers run where coarse crystals have to be dewatered around the clock. Peelers run where a fine product has to be filtered, washed, and discharged batch after batch. We repair both in every sector.',
      items: [
        { slug: 'chemical', detail: 'Bulk crystals, salts, and polymers on pushers; fine and specialty chemicals on peelers.' },
        { slug: 'pharmaceutical', detail: 'Peeler centrifuges on active ingredients and intermediates, where knife setup and seal condition protect the batch.' },
        { slug: 'mining-manufacturing', detail: 'Salt, potash, soda ash, and coal dewatered on abrasive, continuous pusher duty.' },
        { slug: 'food-beverage', detail: 'Starch on peelers; salt and sugar on pushers.' },
        { slug: 'dairy', detail: 'Lactose crystals dewatered and washed.' },
        { slug: 'wastewater-treatment', detail: 'Salts from evaporator and crystallizer systems dewatered on pushers.' },
        { slug: 'oil-gas', detail: 'Petrochemical crystals and polymer intermediates.' },
      ],
      also: ['rendering'],
      note: 'Running a pusher or peeler on another product? We service it, and we scope the repair around your crystal, your cake, and your duty cycle.',
    },
    brands: {
      heading: 'Pusher and peeler centrifuge brands we repair',
      intro: 'We repair every make of pusher and peeler centrifuge, including models the manufacturer no longer supports.',
      slugs: [
        'krauss-maffei', 'ferrum', 'escher-wyss', 'siebtechnik', 'heinkel', 'rousselet-robatel', 'ametek',
        'bird', 'andritz', 'broadbent', 'tema', 'alfa-laval', 'westfalia', 'carl-padberg',
      ],
    },
    quote: {
      heading: 'Request a pusher or peeler centrifuge repair quote',
      intro: 'Tell us about the machine and the cake. Photos of the nameplate, screens, and discharge help the most.',
      checklist: [
        'Brand, model, and serial number',
        'Pusher or peeler, and basket diameter if known',
        'Number of stages on a pusher, or knife type on a peeler',
        'What it processes, and what the cake is doing',
        'Symptoms: stroke, moisture, heel, vibration, leaks',
      ],
    },
    closingCta: {
      heading: 'Get your filtering centrifuge back to full throughput',
      body: 'Send the machine details for an inspection-first quote, or call to talk through the problem with a repair specialist.',
    },
  },
}

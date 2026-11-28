// Seeds the 14 service pages (task 2.3) into the Payload `services` collection with
// authored, plain-technical copy. Idempotent: upserts by slug and publishes.
// No fabricated stats/turnaround/testimonials — quantitative claims stay out or are
// framed as ranges. Run: pnpm tsx scripts/seed-services.ts
// Pass slugs to update only those pages and leave every other doc (and any /admin
// edits to it) alone: pnpm tsx scripts/seed-services.ts basket-centrifuge-repair
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
function loadEnv() {
  const file = resolve(root, '.env.local')
  if (!existsSync(file)) return
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m) continue
    let v = m[2].trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
    if (!(m[1] in process.env)) process.env[m[1]] = v
  }
}

function truncate(s: string, max: number): string {
  if (s.length <= max) return s
  const cut = s.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > max - 20 ? cut.slice(0, lastSpace) : cut).replace(/[.,;\s]+$/, '')
}

const cap = (item: string, detail?: string) => ({ item, detail })
const step = (title: string, description?: string) => ({ title, description })
const qa = (question: string, answer: string) => ({ question, answer })
const link = (label: string, href: string) => ({ label, href })

// Common brand + industry links reused across pages (satisfies internal-link rule).
const B = {
  sharples: link('Sharples', '/brands/sharples/'),
  alfaLaval: link('Alfa Laval', '/brands/alfa-laval/'),
  westfalia: link('GEA Westfalia', '/brands/westfalia/'),
  andritz: link('Andritz', '/brands/andritz/'),
  bird: link('Bird', '/brands/bird/'),
  flottweg: link('Flottweg', '/brands/flottweg/'),
  centrisys: link('Centrisys', '/brands/centrisys/'),
  tolhurst: link('Tolhurst', '/brands/tolhurst/'),
  broadbent: link('Broadbent', '/brands/broadbent/'),
  westernStates: link('Western States', '/brands/western-states/'),
  heinkel: link('Heinkel', '/brands/heinkel/'),
  kraussMaffei: link('Krauss-Maffei', '/brands/krauss-maffei/'),
  ferrum: link('Ferrum', '/brands/ferrum/'),
  siebtechnik: link('Siebtechnik', '/brands/siebtechnik/'),
}
const I = {
  rendering: link('Rendering', '/industries/rendering/'),
  wastewater: link('Wastewater Treatment', '/industries/wastewater-treatment/'),
  chemical: link('Chemical', '/industries/chemical/'),
  foodBev: link('Food & Beverage', '/industries/food-beverage/'),
  oilGas: link('Oil & Gas', '/industries/oil-gas/'),
  pharma: link('Pharmaceutical', '/industries/pharmaceutical/'),
  mining: link('Mining & Manufacturing', '/industries/mining-manufacturing/'),
  dairy: link('Dairy', '/industries/dairy/'),
}

type FormTypeValue = 'request_quote' | 'emergency_service' | 'free_inspection' | 'contact' | 'send_photos'

interface Svc {
  slug: string
  title: string
  /** Page H1 when it should say more than the title (keyword plus scope). */
  h1?: string
  /** <title> override, max 60 characters. Defaults to "<title> | Centrifuge World". */
  seoTitle?: string
  formType?: FormTypeValue
  emergencyVariant?: boolean
  answerBoxQuestion: string
  answerBox: string
  intro: string
  capabilitiesHeading?: string
  capabilities: { item: string; detail?: string }[]
  processHeading?: string
  process?: { title: string; description?: string }[]
  faqs: { question: string; answer: string }[]
  relatedServices: { label: string; href: string }[]
  relatedBrands: { label: string; href: string }[]
  relatedIndustries: { label: string; href: string }[]
  seoDescription: string
}

export const REBUILD_PROCESS = [
  step('Inspect', 'Full teardown inspection and failure analysis to find the root cause.'),
  step('Quote', 'A clear, inspection-first scope of work and price — no surprises.'),
  step('Rebuild', 'Repair or rebuild worn components to restore OEM performance.'),
  step('Balance', 'Dynamic hard-bearing balancing of the rotating assembly.'),
  step('Test', 'Run-test to verify vibration and performance before shipment.'),
  step('Return', 'Documented, crated, and returned ready to install.'),
]

export const SERVICES: Svc[] = [
  {
    slug: 'centrifuge-repair',
    title: 'Centrifuge Repair',
    h1: 'Industrial Centrifuge Repair for Every Brand and Machine Type',
    seoTitle: 'Industrial Centrifuge Repair | All Brands | Centrifuge World',
    answerBoxQuestion: 'Who repairs industrial centrifuges?',
    answerBox:
      'Centrifuge World repairs industrial centrifuges of every brand and type. Since 1939, from three US facilities, we have repaired and rebuilt decanter, basket, disc stack, pusher, and peeler machines for plants in every industry, with in-house machining, dynamic balancing, test runs, nationwide field service, and a 24/7 emergency line.',
    intro:
      'One independent shop for every centrifuge in your plant. We find the root cause, repair or rebuild the machine to OEM specification, balance it, test-run it, and return it ready to install.',
    capabilitiesHeading: 'What we repair',
    capabilities: [
      cap('Decanter centrifuges', 'Bowls, scroll conveyors, feed zones, gearboxes, and main bearings.'),
      cap('Basket centrifuges', 'Baskets, spindles, bearing housings, plows, brakes, and drives.'),
      cap('Disc stack separators', 'Bowls, disc stacks, closing mechanisms, spindles, and gear or belt drives.'),
      cap('Pusher and peeler centrifuges', 'Pusher mechanisms, hydraulics, screens, peeler knives, and controls.'),
      cap('Gearboxes and drives', 'Planetary and cyclo gearboxes, back-drives, clutches, couplings, and motors.'),
      cap('Rotating assemblies', 'Bowls, scrolls, and baskets dynamically balanced on hard-bearing machines.'),
      cap('Wear surfaces', 'Hard-surfacing and carbide tiles on scroll flights, feed zones, and discharge ports.'),
      cap('Obsolete and backordered parts', 'Reverse-engineered and machined in our own shops when originals are unavailable.'),
      cap('Root-cause diagnosis', 'Teardown inspection and failure analysis, so the repair fixes the cause and not only the symptom.'),
    ],
    process: REBUILD_PROCESS,
    faqs: [
      qa('What types of centrifuges do you repair?', 'All of the common industrial types: decanter (solid bowl and screen bowl), basket, disc stack separators, pusher, and peeler centrifuges, along with the gearboxes and drives that run them.'),
      qa('Do you repair all brands of centrifuges?', 'Yes. Centrifuge World is an independent repair specialist, not tied to one manufacturer. We service 45+ OEM brands, including Sharples, Alfa Laval, GEA Westfalia, Andritz, Bird, and Flottweg, and we repair makes and models beyond that list.'),
      qa('Which industries do you serve?', 'Every industry that runs a centrifuge. That includes rendering, wastewater treatment, chemical, food and beverage, dairy, oil and gas, pharmaceutical, and mining and manufacturing, along with ethanol, pulp and paper, recycling, and power generation.'),
      qa('How much does centrifuge repair cost?', 'It depends on the machine type, its size, and what the inspection finds. We quote after inspection so the price reflects the actual work. A repair or rebuild typically costs a fraction of a new machine.'),
      qa('How long does a centrifuge repair take?', 'Turnaround depends on the size of the machine, the damage found, and parts. You get a schedule with the quote, and emergency jobs are expedited. TODO(verify: typical turnaround ranges by machine class with client before publishing numbers).'),
      qa('Can you repair a centrifuge the manufacturer no longer supports?', 'Yes. When parts are obsolete or backordered, we reverse-engineer the component and machine it in-house, so an older machine can stay in service.'),
      qa('Do you repair on-site or in your shop?', 'Both. Most repairs come to one of our three facilities, where we can machine, balance, and test-run. Field technicians handle on-site inspection, vibration analysis, repair, and startup when the machine cannot leave the plant.'),
      qa('My centrifuge is down right now. Can you help?', 'Yes. Call the 24/7 emergency line. It reaches technicians who can mobilize field service and move your machine to the front of the shop schedule.'),
    ],
    relatedServices: [link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/'), link('Decanter Centrifuge Repair', '/services/decanter-centrifuge-repair/'), link('Emergency Centrifuge Service', '/services/emergency-centrifuge-service/'), link('Field Service', '/services/field-service/'), link('Centrifuge Inspections', '/services/centrifuge-inspections/')],
    relatedBrands: [B.sharples, B.alfaLaval, B.westfalia, B.andritz, B.bird, B.flottweg],
    relatedIndustries: [I.rendering, I.wastewater, I.chemical, I.foodBev, I.dairy, I.oilGas, I.pharma, I.mining],
    seoDescription: 'Industrial centrifuge repair for every brand and type: decanter, basket, disc stack, pusher, and peeler. Machined, balanced, and test-run. 24/7 emergency.',
  },
  {
    slug: 'centrifuge-rebuilds',
    title: 'Centrifuge Rebuilds',
    answerBoxQuestion: 'What does a centrifuge rebuild include?',
    answerBox:
      'A Centrifuge World rebuild is a full restoration: teardown inspection, replacement or refurbishment of worn bowls, scrolls, bearings, and seals, hard-surfacing where needed, dynamic balancing, and a documented test-run. The result performs to OEM specification, typically at a fraction of the cost of a new machine.',
    intro:
      'When wear has accumulated across a machine, a rebuild is the economical path back to reliable production. We restore the components that matter and verify the result on the test stand.',
    capabilities: [
      cap('Bowl & rotor restoration', 'Repair or replace worn bowls, rotors, and shells to spec.'),
      cap('Scroll / conveyor rebuild', 'Rebuild and re-tile scroll conveyors that have lost profile.'),
      cap('Bearing & seal replacement', 'New bearings, seals, and wear components throughout.'),
      cap('Hard-surfacing', 'Carbide tiles and hard-facing on high-wear surfaces.'),
      cap('Dynamic balancing', 'Hard-bearing balancing of the full rotating assembly.'),
      cap('Documented test-run', 'Vibration and performance verified and recorded before return.'),
    ],
    process: REBUILD_PROCESS,
    faqs: [
      qa('How much can a rebuild save versus a new machine?', 'A quality rebuild typically costs a fraction of replacement. Exact savings depend on machine size and condition; we quote after inspection.'),
      qa('Will a rebuilt machine perform like new?', 'Rebuilds are restored to OEM performance specifications and test-run to verify vibration and throughput before shipment.'),
      qa('What gets replaced in a rebuild?', 'Whatever inspection shows is worn — commonly bearings, seals, scroll tiles, and bowl or shell surfaces — plus balancing and testing.'),
    ],
    relatedServices: [link('Centrifuge Repair', '/services/centrifuge-repair/'), link('Balancing & Testing', '/services/balancing-testing/'), link('Parts & Fabrication', '/services/parts-fabrication/')],
    relatedBrands: [B.sharples, B.bird, B.andritz],
    relatedIndustries: [I.rendering, I.oilGas],
    seoDescription: 'Full industrial centrifuge rebuilds: bowl and scroll restoration, bearings, seals, hard-surfacing, dynamic balancing, and documented test-run — restored to OEM performance.',
  },
  {
    slug: 'decanter-centrifuge-repair',
    title: 'Decanter Centrifuge Repair',
    answerBoxQuestion: 'Who repairs and rebuilds decanter centrifuges?',
    answerBox:
      'Centrifuge World repairs and rebuilds decanter (solid-bowl) centrifuges from every major OEM. We service bowls, scroll conveyors, main and gearbox bearings, and drive systems, then hard-bearing balance and test-run the assembly so your decanter returns to reliable separation performance.',
    intro:
      'Decanters take continuous wear on the scroll and bowl. We rebuild the wear path, restore the gearbox and bearings, and balance the assembly so the machine runs smooth and separates cleanly.',
    capabilities: [
      cap('Bowl & shell repair', 'Restore or replace worn bowl surfaces and feed zones.'),
      cap('Scroll conveyor rebuild', 'Re-tile and true scroll flights that have worn down.'),
      cap('Gearbox service', 'Repair or rebuild the decanter gearbox and back-drive.'),
      cap('Bearing replacement', 'Main and pillow-block bearings replaced to spec.'),
      cap('Dynamic balancing', 'Hard-bearing balancing of bowl and scroll.'),
    ],
    process: REBUILD_PROCESS,
    faqs: [
      qa('What are common decanter failure signs?', 'Vibration, bearing noise or heat, reduced separation quality, scroll wear, leaks, and gearbox issues or amperage spikes.'),
      qa('Do you rebuild the scroll conveyor?', 'Yes — we re-tile and true worn scroll flights, or replace the scroll when wear is beyond repair.'),
      qa('Can you service the decanter gearbox too?', 'Yes. Gearbox repair is part of a decanter rebuild, or available on its own.'),
    ],
    relatedServices: [link('Gearbox Repair', '/services/gearbox-repair/'), link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/'), link('Balancing & Testing', '/services/balancing-testing/')],
    relatedBrands: [B.sharples, B.alfaLaval, B.flottweg],
    relatedIndustries: [I.wastewater, I.oilGas],
    seoDescription: 'Decanter centrifuge repair and rebuilds — bowls, scroll conveyors, gearboxes, and bearings restored, hard-bearing balanced and test-run. All major OEM brands.',
  },
  {
    slug: 'basket-centrifuge-repair',
    title: 'Basket Centrifuge Repair',
    h1: 'Basket Centrifuge Repair and Rebuilds for Every Brand',
    seoTitle: 'Basket Centrifuge Repair & Rebuilds | Centrifuge World',
    answerBoxQuestion: 'Do you repair basket centrifuges?',
    answerBox:
      'Yes. Centrifuge World repairs and rebuilds basket centrifuges of every brand: top-discharge, bottom-discharge, and peeler machines with perforate or imperforate baskets. We restore baskets, spindles, bearings, plows, brakes, and drives, then dynamically balance and test-run the machine so it returns to smooth, safe batch operation.',
    intro:
      'A basket centrifuge is only as good as its basket, its spindle, and its balance. We restore all three on any make and prove the result on a test run before the machine goes back to your plant.',
    capabilitiesHeading: 'What we repair on a basket centrifuge',
    capabilities: [
      cap('Basket inspection and repair', 'Baskets checked for cracks, corrosion, and distortion, then repaired where that is sound or replaced where it is not.'),
      cap('Spindle and bearing housing', 'Spindles checked for runout and wear, bearing seats restored, and new bearings and seals fitted.'),
      cap('Plow and unloader', 'Plow blades, shafts, pivots, actuators, and stops rebuilt and set to clear the cake without touching the filter media.'),
      cap('Suspension and isolation', 'Links, buffers, and isolators renewed so the machine rides out normal load imbalance.'),
      cap('Drive and brake', 'Belt, hydraulic, and direct drives, clutches and couplings, and brakes restored.'),
      cap('Housing and process connections', 'Curbs, covers, feed and wash pipes, and discharge chutes repaired or refabricated.'),
      cap('Screens and liners', 'Backing screens and liners replaced and perforations cleared.'),
      cap('Dynamic balancing', 'Every repaired basket balanced on a hard-bearing machine.'),
      cap('Test run', 'The assembled machine run and its vibration verified before it ships.'),
    ],
    process: REBUILD_PROCESS,
    faqs: [
      qa('Do you repair both manual and automatic basket centrifuges?', 'Yes. We repair top-discharge machines that are unloaded by hand, bottom-discharge machines with a plow, and peeler centrifuges that discharge with a knife while turning.'),
      qa('Which basket centrifuge brands do you repair?', 'Every make. Tolhurst, Western States, Broadbent, Heinkel, Rousselet Robatel, Ametek, Ketema, and Sharples are among the basket machines we see most, and we service makes beyond that list.'),
      qa('Can a cracked or corroded basket be repaired?', 'Sometimes. It depends on the material, where the damage is, and how far it has gone. A basket is a safety-critical part, so we inspect it first and recommend replacement when a repair would not be sound.'),
      qa('Why is my basket centrifuge vibrating?', 'The usual causes are an uneven cake from poor feed distribution or blinded filter media, a basket out of balance from corrosion or buildup, a bent spindle, worn bearings, or worn suspension parts. Inspection shows which one it is.'),
      qa('Do you rebalance the basket after a repair?', 'Always. Any weld, patch, or change in material shifts the balance, so every basket we work on is dynamically balanced and the machine is test-run before it ships.'),
      qa('Can you make parts for an obsolete basket centrifuge?', 'Yes. We reverse-engineer and machine spindles, housings, plow parts, and other components in-house, and we replace baskets when the original can no longer be repaired.'),
      qa('Do you buy or sell used basket centrifuges?', 'Yes. We buy basket centrifuges in most conditions and sell inspected, reconditioned machines. Ask us about current inventory or about selling a machine you no longer run.'),
      qa('What do you need to quote a basket centrifuge repair?', 'The brand, model, and serial number, the basket diameter and material if you know them, how the machine discharges, the symptoms, and photos of the nameplate and any visible damage.'),
    ],
    relatedServices: [link('Pusher & Peeler Centrifuge Repair', '/services/pusher-peeler-centrifuge-repair/'), link('Balancing & Testing', '/services/balancing-testing/'), link('Centrifuge Inspections', '/services/centrifuge-inspections/'), link('Parts & Fabrication', '/services/parts-fabrication/'), link('Used Basket Centrifuges', '/used-centrifuges/basket-centrifuges/')],
    relatedBrands: [B.tolhurst, B.westernStates, B.broadbent, B.heinkel],
    relatedIndustries: [I.chemical, I.pharma, I.foodBev, I.mining],
    seoDescription: 'Basket centrifuge repair for every brand. Baskets, spindles, bearings, plows, and drives rebuilt, balanced, and test-run. Top or bottom discharge.',
  },
  {
    slug: 'disc-stack-centrifuge-repair',
    title: 'Disc Stack Centrifuge Repair',
    h1: 'Disc Stack Centrifuge Repair and Separator Rebuilds',
    seoTitle: 'Disc Stack Centrifuge Repair | Separators | Centrifuge World',
    answerBoxQuestion: 'Do you repair disc stack centrifuges?',
    answerBox:
      'Yes. Centrifuge World repairs and rebuilds disc stack centrifuges of every brand, including clarifiers, purifiers, concentrators, self-cleaning separators, and nozzle machines. We service bowls, disc stacks, sliding pistons, spindles, bearings, and gear or belt drives, then balance and test-run the separator so it returns to clean, high-speed separation.',
    intro:
      'Disc stack separators run at higher speeds and closer tolerances than most process equipment. We rebuild the bowl, spindle, and drive on any make, balance the bowl, and test-run the separator before it ships.',
    capabilitiesHeading: 'What we repair on a disc stack separator',
    capabilities: [
      cap('Bowl inspection and repair', 'Bowl body, hood, and lock rings checked for erosion, corrosion, and thread wear, with sealing surfaces restored.'),
      cap('Disc stack service', 'Every disc cleaned and inspected for erosion, cracks, and worn spacers, then restacked in order.'),
      cap('Self-cleaning mechanism', 'Sliding piston, seal rings, and operating-water valves rebuilt so the bowl opens fully and closes tight.'),
      cap('Spindle and bearings', 'Vertical spindle, upper and lower bearings, and springs or buffers renewed.'),
      cap('Gear and belt drives', 'Worm wheel and worm, flat-belt drives, clutches, fluid couplings, and brakes rebuilt.'),
      cap('Seals and gaskets', 'Bowl seal kits and gaskets replaced throughout, with paring discs and inlet and outlet parts inspected.'),
      cap('Nozzles', 'Nozzles and holders on nozzle separators inspected for wear and replaced as sets.'),
      cap('Bowl balancing', 'The bowl balanced as an assembly after any repair.'),
      cap('Test run', 'Speed, vibration, and discharge function verified before the separator ships.'),
    ],
    process: REBUILD_PROCESS,
    faqs: [
      qa('What kinds of disc stack separators do you service?', 'Clarifiers, purifiers, and concentrators, with solid-wall, self-cleaning, or nozzle bowls, in gear-driven and belt-driven designs. That covers liquid-solid and liquid-liquid duties across food, dairy, oil, and process industries.'),
      qa('Which disc stack centrifuge brands do you repair?', 'Every make. Alfa Laval and GEA Westfalia separators are the ones we see most, and we also service Flottweg, Andritz, and other brands, including older models the manufacturer no longer supports.'),
      qa('Do you rebalance separator bowls?', 'Yes. A disc stack bowl turns at several thousand RPM, so the bowl is balanced as an assembly after any repair and the separator is test-run before it is returned.'),
      qa('How often should a disc stack centrifuge be serviced?', 'Follow the service schedule for your model, which is normally set by operating hours and splits into routine and major services. We adjust the interval to your duty, your product, and the wear we find.'),
      qa('Why will my separator bowl not close or hold its seal?', 'Usually worn seal rings or sliding piston seals, or an operating-water supply that is weak or blocked. Scale in the water passages and worn valves cause the same symptom. All of it is addressed in a bowl rebuild.'),
      qa('Can a worn or eroded separator bowl be repaired?', 'It depends on where the wear is and how deep. The bowl is a safety-critical part, so we inspect and measure it first and tell you whether it can be restored or should be replaced.'),
      qa('Can you supply parts and seal kits for older separators?', 'Yes. We source or fabricate wear parts and seals as part of the rebuild, including parts for separators that are no longer in production.'),
      qa('What do you need to quote a disc stack centrifuge repair?', 'The brand, model, and serial number from the nameplate, the bowl type, what the separator processes, the symptoms, and the hours since its last major service if you know them.'),
    ],
    relatedServices: [link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/'), link('Balancing & Testing', '/services/balancing-testing/'), link('Parts & Fabrication', '/services/parts-fabrication/'), link('Preventive Maintenance', '/services/preventive-maintenance/'), link('Used Disc-Stack Separators', '/used-centrifuges/disc-stack-separators/')],
    relatedBrands: [B.alfaLaval, B.westfalia, B.flottweg, B.andritz],
    relatedIndustries: [I.dairy, I.foodBev, I.pharma, I.oilGas],
    seoDescription: 'Disc stack centrifuge and separator repair for every brand. Bowls, disc stacks, spindles, and drives rebuilt, balanced, and test-run. 24/7 emergency.',
  },
  {
    slug: 'pusher-peeler-centrifuge-repair',
    title: 'Pusher & Peeler Centrifuge Repair',
    h1: 'Pusher and Peeler Centrifuge Repair and Rebuilds',
    seoTitle: 'Pusher & Peeler Centrifuge Repair | Centrifuge World',
    answerBoxQuestion: 'Do you repair pusher and peeler centrifuges?',
    answerBox:
      'Yes. Centrifuge World repairs and rebuilds pusher and peeler centrifuges of every brand. We service pusher plates, hydraulic pusher drives, baskets, wedge-wire screens, peeler knives, discharge chutes, bearings, and drives, then balance and test-run the machine so continuous and batch filtration returns to full throughput and dry cake.',
    intro:
      'Filtering centrifuges earn their keep on cake dryness and uptime. We rebuild the pusher drive, the baskets and screens, and the peeler knife and hydraulics on any make, then balance and test-run the machine.',
    capabilitiesHeading: 'What we repair on pusher and peeler centrifuges',
    capabilities: [
      cap('Pusher mechanism', 'Pusher plate, push shaft, piston, cylinder, and reversing valves rebuilt for full stroke length and rate.'),
      cap('Hydraulic system', 'Pumps, coolers, seals, and controls serviced, with pressure and stroke verified.'),
      cap('Baskets and screens', 'Wedge-wire and slotted screens replaced, with basket seats and retaining rings restored.'),
      cap('Multi-stage baskets', 'Each basket stage rebuilt and the assembly balanced.'),
      cap('Peeler knife and discharge', 'Knife, knife carrier, actuator, and chute or screw discharge rebuilt and set for a thin, even heel.'),
      cap('Feed and wear parts', 'Feed distributors, wear rings, and collecting housing surfaces restored.'),
      cap('Bearings and shaft seals', 'Main bearings replaced and the seals between process and oil renewed.'),
      cap('Drive', 'Belt drives, couplings, and motors restored.'),
      cap('Balance and test run', 'The rotating assembly balanced and the machine test-run before it ships.'),
    ],
    process: REBUILD_PROCESS,
    faqs: [
      qa('What is the difference between a pusher and a peeler centrifuge?', 'Both filter a slurry through a rotating basket. A pusher is continuous: a reciprocating plate moves the cake along the screen and out. A peeler is a batch machine that fills, washes, spins dry, and cuts the cake out with a knife. We repair both.'),
      qa('Which pusher and peeler brands do you repair?', 'Every make. Krauss-Maffei, Ferrum, Siebtechnik, Heinkel, and Rousselet Robatel are among the filtering centrifuges we see most, and we service makes and models beyond that list.'),
      qa('Do you rebuild pusher centrifuge hydraulics?', 'Yes. The hydraulic drive that makes the stroke is part of the rebuild: the piston and cylinder, the reversing valves, the pump, the cooler, and the seals.'),
      qa('Why is my pusher centrifuge discharging wet cake?', 'Common causes are screens that are blinded or worn wide, a stroke that has become short or slow, or a feed that is too dilute for the basket to drain. Inspection separates a machine problem from a process change.'),
      qa('Why does my peeler leave a thick or uneven heel?', 'Usually a worn or misadjusted knife, wear in the knife carrier, or a weak actuator. We rebuild the knife assembly and reset its travel so it cuts close without touching the filter media.'),
      qa('Can you replace worn wedge-wire screens?', 'Yes. Screens are replaced, and the basket seats and retaining rings that hold them are restored so the new screens seat and seal correctly.'),
      qa('Do you service multi-stage pusher centrifuges?', 'Yes. We repair single-stage and multi-stage pushers, rebuilding each basket stage and balancing the rotating assembly.'),
      qa('What do you need to quote a pusher or peeler repair?', 'The brand, model, and serial number, whether it is a pusher or a peeler, the number of stages or the knife type, what it processes, the symptoms, and photos of the nameplate, screens, and discharge.'),
    ],
    relatedServices: [link('Basket Centrifuge Repair', '/services/basket-centrifuge-repair/'), link('Parts & Fabrication', '/services/parts-fabrication/'), link('Balancing & Testing', '/services/balancing-testing/'), link('Field Service', '/services/field-service/'), link('Used Pusher & Peeler Centrifuges', '/used-centrifuges/pusher-peeler-centrifuges/')],
    relatedBrands: [B.kraussMaffei, B.ferrum, B.siebtechnik, B.heinkel],
    relatedIndustries: [I.chemical, I.pharma, I.mining, I.foodBev],
    seoDescription: 'Pusher and peeler centrifuge repair for every brand. Pusher drives, hydraulics, screens, baskets, and peeler knives rebuilt, balanced, and test-run.',
  },
  {
    slug: 'emergency-centrifuge-service',
    title: 'Emergency Centrifuge Service',
    formType: 'emergency_service',
    emergencyVariant: true,
    answerBoxQuestion: 'Do you offer emergency centrifuge repair?',
    answerBox:
      'Yes. Centrifuge World offers 24/7 emergency centrifuge repair. When your machine is down, our on-call line reaches technicians who mobilize field service and expedite shop turnaround to get you back in production. Call 832-338-4990 any time, day or night.',
    intro:
      'A stopped centrifuge stops production. Our emergency team responds around the clock with field diagnosis, expedited repair, and rapid parts to shorten downtime.',
    capabilities: [
      cap('24/7 on-call line', 'Reach a real technician any hour at 832-338-4990.'),
      cap('Rapid field diagnosis', 'On-site assessment to get you running or plan the fastest fix.'),
      cap('Expedited shop turnaround', 'Emergency jobs move to the front of the shop queue.'),
      cap('Rush parts & fabrication', 'In-house machining to keep a repair moving.'),
    ],
    process: [
      step('Call', 'Reach the 24/7 line and describe what happened.'),
      step('Diagnose', 'Phone triage, then field service if needed.'),
      step('Stabilize or pull', 'Repair on-site where possible, or expedite to the shop.'),
      step('Return to service', 'Get the machine back in production as fast as safely possible.'),
    ],
    faqs: [
      qa('How fast can you respond?', 'Our line is staffed 24/7 and we mobilize field service and expedited shop work immediately; response time depends on location and machine.'),
      qa('What should I have ready when I call?', 'Machine type, brand and model if known, and a short description of what happened — noises, vibration, leaks, or alarms.'),
      qa('Can you get emergency parts made?', 'Yes — our in-house machine shops fabricate rush wear parts to keep a repair moving.'),
    ],
    relatedServices: [link('Field Service', '/services/field-service/'), link('Centrifuge Repair', '/services/centrifuge-repair/'), link('Preventive Maintenance', '/services/preventive-maintenance/')],
    relatedBrands: [B.sharples, B.alfaLaval],
    relatedIndustries: [I.oilGas, I.wastewater],
    seoDescription: '24/7 emergency centrifuge repair. On-call technicians, rapid field diagnosis, expedited shop turnaround, and rush parts. Call 832-338-4990 any time.',
  },
  {
    slug: 'field-service',
    title: 'Field Service',
    formType: 'free_inspection',
    answerBoxQuestion: 'Do you offer on-site centrifuge field service?',
    answerBox:
      'Yes. Centrifuge World provides nationwide on-site field service: inspection, repair, vibration analysis, installation support, and commissioning. Our field technicians diagnose problems where your machine sits and either resolve them on-site or plan the fastest path to a shop repair.',
    intro:
      'Some work is best done where the machine runs. Our field technicians bring shop expertise on-site for diagnosis, repair, alignment, and startup support.',
    capabilities: [
      cap('On-site inspection & repair', 'Diagnose and repair without pulling the machine when possible.'),
      cap('Vibration analysis', 'Measure and interpret vibration to find the cause.'),
      cap('Installation & commissioning', 'Set, align, and start up machines correctly.'),
      cap('Nationwide coverage', 'Technicians travel to your plant across the US.'),
    ],
    faqs: [
      qa('Where do you provide field service?', 'Nationwide across the US. Travel and scheduling are arranged when you contact us.'),
      qa('Can you do vibration analysis on-site?', 'Yes — on-site vibration measurement and analysis is part of our field service.'),
      qa('Do you support new installations?', 'Yes; we provide installation, alignment, and commissioning support.'),
    ],
    relatedServices: [link('Emergency Centrifuge Service', '/services/emergency-centrifuge-service/'), link('Preventive Maintenance', '/services/preventive-maintenance/'), link('Balancing & Testing', '/services/balancing-testing/')],
    relatedBrands: [B.andritz, B.flottweg],
    relatedIndustries: [I.mining, I.rendering],
    seoDescription: 'Nationwide on-site centrifuge field service — inspection, repair, vibration analysis, installation, and commissioning by experienced technicians.',
  },
  {
    slug: 'preventive-maintenance',
    title: 'Preventive Maintenance',
    formType: 'free_inspection',
    answerBoxQuestion: 'Do you offer centrifuge preventive maintenance programs?',
    answerBox:
      'Yes. Centrifuge World builds preventive maintenance programs that catch wear before it becomes downtime. Scheduled inspections, vibration monitoring, wear tracking, and planned rebuilds keep your centrifuges running and let you budget maintenance instead of reacting to failures.',
    intro:
      'Planned maintenance is cheaper than emergency repair. We help you schedule inspections and rebuilds around your production, not around breakdowns.',
    capabilities: [
      cap('Scheduled inspections', 'Regular checks tied to your run hours.'),
      cap('Vibration monitoring', 'Trend vibration to predict wear.'),
      cap('Wear tracking', 'Track scroll, bearing, and seal wear over time.'),
      cap('Planned rebuilds', 'Schedule rebuilds during planned downtime.'),
    ],
    faqs: [
      qa('Why run a preventive maintenance program?', 'It reduces unplanned downtime, extends machine life, and lets you budget maintenance instead of reacting to failures.'),
      qa('How often should a centrifuge be inspected?', 'It depends on duty and material; we set an interval based on your run hours and history.'),
      qa('Can you schedule rebuilds around our shutdowns?', 'Yes — planned rebuilds are timed to your production schedule.'),
    ],
    relatedServices: [link('Centrifuge Inspections', '/services/centrifuge-inspections/'), link('Field Service', '/services/field-service/'), link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/')],
    relatedBrands: [B.sharples, B.westfalia],
    relatedIndustries: [I.foodBev, I.wastewater],
    seoDescription: 'Centrifuge preventive maintenance programs — scheduled inspections, vibration monitoring, wear tracking, and planned rebuilds to prevent downtime.',
  },
  {
    slug: 'centrifuge-inspections',
    title: 'Centrifuge Inspections',
    formType: 'free_inspection',
    answerBoxQuestion: 'Can you inspect a centrifuge before quoting repairs?',
    answerBox:
      'Yes. Centrifuge World works inspection-first. Before any quote, we tear down and inspect the machine to find the real cause of a problem, then scope the repair or rebuild accurately. You get a clear picture of what is worn and what it will take to fix it.',
    intro:
      'A good repair starts with an honest inspection. We look at the whole machine, not just the obvious symptom, so the quote reflects the actual work.',
    capabilities: [
      cap('Teardown inspection', 'Disassemble and examine bowls, scrolls, bearings, and drives.'),
      cap('Failure analysis', 'Identify the root cause, not just the symptom.'),
      cap('Wear measurement', 'Measure and document component wear.'),
      cap('Accurate scope & quote', 'A repair plan based on what we actually find.'),
    ],
    faqs: [
      qa('Is the inspection free?', 'Inspection terms depend on the machine and whether it comes to the shop or is inspected on-site — ask when you contact us. TODO(verify: free vs. paid inspection terms with client).'),
      qa('What does an inspection cover?', 'A full teardown and examination of bowls, scrolls, bearings, seals, gearbox, and drive, with wear documented.'),
      qa('Do I have to commit to a repair to get an inspection?', 'No — the inspection gives you the information to decide.'),
    ],
    relatedServices: [link('Centrifuge Repair', '/services/centrifuge-repair/'), link('Preventive Maintenance', '/services/preventive-maintenance/'), link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/')],
    relatedBrands: [B.bird, B.centrisys],
    relatedIndustries: [I.wastewater, I.chemical],
    seoDescription: 'Inspection-first centrifuge service. Teardown inspection, failure analysis, and wear measurement before an accurate repair or rebuild quote.',
  },
  {
    slug: 'balancing-testing',
    title: 'Balancing & Testing',
    answerBoxQuestion: 'Do you balance and test-run centrifuge rotating assemblies?',
    answerBox:
      'Yes. Centrifuge World performs dynamic hard-bearing balancing and full test-runs on centrifuge rotating assemblies. Every bowl, scroll, and basket we rebuild is balanced and verified for vibration and performance before it ships, so the machine runs smooth from the moment it is reinstalled.',
    intro:
      'Balance is what keeps a high-speed machine smooth and long-lived. We balance the rotating assembly on a hard-bearing stand and test-run it to confirm the result.',
    capabilities: [
      cap('Dynamic hard-bearing balancing', 'Precision balancing of bowls, scrolls, and baskets.'),
      cap('Vibration verification', 'Measure and document vibration to spec.'),
      cap('Full test-run', 'Run the assembly to confirm performance before shipment.'),
      cap('Balance-only service', 'Send us an assembly for balancing on its own.'),
    ],
    faqs: [
      qa('Why does balancing matter?', 'An unbalanced rotating assembly causes vibration that damages bearings and seals and shortens machine life; balancing prevents it.'),
      qa('Can I send just a bowl or scroll for balancing?', 'Yes — balance-only service is available for individual rotating assemblies.'),
      qa('Do you document the results?', 'Yes; vibration and balance results are recorded and provided with the machine.'),
    ],
    relatedServices: [link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/'), link('Decanter Repair', '/services/decanter-centrifuge-repair/'), link('Parts & Fabrication', '/services/parts-fabrication/')],
    relatedBrands: [B.sharples, B.andritz],
    relatedIndustries: [I.oilGas, I.mining],
    seoDescription: 'Dynamic hard-bearing centrifuge balancing and test-run. Bowls, scrolls, and baskets balanced and vibration-verified before shipment.',
  },
  {
    slug: 'parts-fabrication',
    title: 'Parts & Fabrication',
    answerBoxQuestion: 'Can you fabricate custom centrifuge parts?',
    answerBox:
      'Yes. Centrifuge World fabricates custom centrifuge parts in-house, including hard-surfacing and carbide tiles, scroll flights, wear components, and gearbox parts. When original parts are unavailable or lead times are long, our machine shops make what your machine needs to get back to work.',
    intro:
      'Long OEM lead times should not keep your machine down. We machine and fabricate wear parts and hard-surfacing in our own shops, matched to your equipment.',
    capabilities: [
      cap('Hard-surfacing & carbide tiles', 'Wear protection on scrolls and high-wear surfaces.'),
      cap('Scroll flights & wear parts', 'Fabricate replacement flights and components.'),
      cap('Gearbox parts', 'Machine gearbox components and back-drive parts.'),
      cap('Settling tanks & custom work', 'Fabrication for related process equipment.'),
      cap('Reverse engineering', 'Make parts when originals are unavailable.'),
    ],
    faqs: [
      qa('Can you make a part that is no longer available?', 'Often yes — we reverse-engineer and fabricate wear parts when OEM parts are discontinued or backordered.'),
      qa('Do you apply carbide tiles and hard-facing?', 'Yes; hard-surfacing and carbide tiling are core to protecting scroll and wear surfaces.'),
      qa('Can you fabricate gearbox parts?', 'Yes — gearbox components and back-drive parts are machined in-house.'),
    ],
    relatedServices: [link('Gearbox Repair', '/services/gearbox-repair/'), link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/'), link('Decanter Repair', '/services/decanter-centrifuge-repair/')],
    relatedBrands: [B.sharples, B.bird],
    relatedIndustries: [I.mining, I.chemical],
    seoDescription: 'In-house centrifuge parts fabrication — hard-surfacing, carbide tiles, scroll flights, wear parts, and gearbox components when OEM parts are unavailable.',
  },
  {
    slug: 'gearbox-repair',
    title: 'Gearbox Repair',
    answerBoxQuestion: 'Do you repair decanter centrifuge gearboxes?',
    answerBox:
      'Yes. Centrifuge World repairs and rebuilds centrifuge gearboxes, including decanter back-drive and planetary gearboxes and Sumitomo units. We inspect, replace worn gears, bearings, and seals, fabricate parts when needed, and test the gearbox so differential and torque are restored.',
    intro:
      'The gearbox sets the differential between bowl and scroll. When it wears, separation suffers. We rebuild the gearbox and restore correct differential and torque.',
    capabilities: [
      cap('Decanter back-drive gearboxes', 'Rebuild the gearbox that sets bowl–scroll differential.'),
      cap('Planetary gearboxes', 'Service planetary units and cyclo drives.'),
      cap('Sumitomo units', 'Repair Sumitomo and comparable gearboxes.'),
      cap('Gears, bearings & seals', 'Replace worn internals to spec.'),
      cap('In-house gearbox parts', 'Fabricate components when originals are unavailable.'),
    ],
    faqs: [
      qa('What gearboxes do you repair?', 'Decanter back-drive gearboxes, planetary and cyclo units, and Sumitomo gearboxes, among others.'),
      qa('How do I know the gearbox is the problem?', 'Loss of differential, unusual noise, amperage changes, or metal in the oil often point to the gearbox; inspection confirms it.'),
      qa('Can you make gearbox parts?', 'Yes — internal components and back-drive parts are machined in-house when needed.'),
    ],
    relatedServices: [link('Decanter Repair', '/services/decanter-centrifuge-repair/'), link('Parts & Fabrication', '/services/parts-fabrication/'), link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/')],
    relatedBrands: [B.sharples, B.flottweg],
    relatedIndustries: [I.wastewater, I.oilGas],
    seoDescription: 'Centrifuge gearbox repair — decanter back-drive, planetary, and Sumitomo gearboxes. Gears, bearings, and seals replaced; differential and torque restored.',
  },
  {
    slug: 'centrifuge-rentals',
    title: 'Centrifuge Rentals',
    formType: 'contact',
    answerBoxQuestion: 'Do you rent industrial centrifuges?',
    answerBox:
      'Centrifuge World can help you keep processing while your machine is being rebuilt. Ask about rental and loaner centrifuge options to bridge planned rebuilds or unexpected downtime, so production keeps moving while your equipment is in our shop.',
    intro:
      'When your machine has to come out of service, a rental can keep product moving. Talk to us about options that fit your process and timeline.',
    capabilities: [
      cap('Bridge planned rebuilds', 'Keep running while your machine is in the shop.'),
      cap('Cover unexpected downtime', 'Options to keep production moving after a failure.'),
      cap('Matched to your process', 'We help identify a suitable machine for your duty.'),
    ],
    faqs: [
      qa('Do you offer rental or loaner centrifuges?', 'Ask our team about rental and loaner options; availability depends on machine type and timing. TODO(verify: current rental fleet and terms with client).'),
      qa('Can a rental bridge a rebuild?', 'That is a common use — a rental keeps you producing while your own machine is rebuilt.'),
      qa('How do I request a rental?', 'Contact us with your machine type and process and we will discuss options.'),
    ],
    relatedServices: [link('Centrifuge Rebuilds', '/services/centrifuge-rebuilds/'), link('Emergency Centrifuge Service', '/services/emergency-centrifuge-service/'), link('Field Service', '/services/field-service/')],
    relatedBrands: [B.sharples, B.alfaLaval],
    relatedIndustries: [I.oilGas, I.rendering],
    seoDescription: 'Centrifuge rental and loaner options to bridge planned rebuilds or unexpected downtime and keep production moving while your machine is serviced.',
  },
]

// The authored doc for one service. Shared by the seeder and by
// scripts/export-services-json.ts, so the JSON fallback snapshot in
// content-migration/services.json can never drift from what gets seeded.
export function toDoc(s: Svc) {
  return {
    title: s.title,
    slug: s.slug,
    h1: s.h1 || s.title,
    formType: s.formType || 'request_quote',
    emergencyVariant: !!s.emergencyVariant,
    answerBoxQuestion: s.answerBoxQuestion,
    answerBox: s.answerBox,
    intro: s.intro,
    capabilitiesHeading: s.capabilitiesHeading || 'What we do',
    capabilities: s.capabilities,
    processHeading: 'How it works',
    process: s.process ?? REBUILD_PROCESS,
    faqs: s.faqs,
    relatedServices: s.relatedServices,
    relatedBrands: s.relatedBrands,
    relatedIndustries: s.relatedIndustries,
    seo: { title: (s.seoTitle || `${s.title} | Centrifuge World`).slice(0, 60), description: truncate(s.seoDescription, 155) },
  }
}

async function main() {
  loadEnv()
  const { default: config } = await import('../src/payload.config.ts')
  const payload = await getPayload({ config })

  const only = process.argv.slice(2)
  const unknown = only.filter((slug) => !SERVICES.some((s) => s.slug === slug))
  if (unknown.length) throw new Error(`Unknown service slug(s): ${unknown.join(', ')}`)
  const targets = only.length ? SERVICES.filter((s) => only.includes(s.slug)) : SERVICES

  for (const s of targets) {
    const existing = await payload.find({ collection: 'services', where: { slug: { equals: s.slug } }, limit: 1 })
    const data = { ...toDoc(s), _status: 'published' as const }
    if (existing.docs.length) {
      await payload.update({ collection: 'services', id: existing.docs[0].id, data })
      console.log(`updated: ${s.slug}`)
    } else {
      await payload.create({ collection: 'services', data })
      console.log(`created: ${s.slug}`)
    }
  }
  console.log(`\nSeeded ${targets.length} services.`)
  process.exit(0)
}

// Only seed when run directly — this module is also imported for its SERVICES data.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}

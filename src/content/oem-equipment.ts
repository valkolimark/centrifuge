import { additionalProfiles } from './oem-expansion'
import { machine, profile, type Profile } from './equipment'

// Reviewed by canonical route, independent of scraped typesServiced, image order and merged slugs.
// See REDESIGN.md for review instructions. Keep the archive and service examples separate.
export const profiles: Record<string, Profile> = {
  ...additionalProfiles,
  aldec: profile(
    'Centrifuge World repairs ALDEC decanters used to dewater sludge. The bowl, scroll and differential drive work together to move solids out of the machine. Tell us whether the cake has become wetter, the centrate has turned cloudy or the drive has started tripping.',
    [
      machine(
        'decanter',
        'aldec-bowl',
        'ALDEC G2 · ALDEC G3',
        'A change in cake moisture can follow a change in feed or scroll performance. Include your usual solids loading, differential speed and recent torque trend.',
      ),
    ],
    'open-decanter',
    'scroll-conveyor',
    'rotor-inspection',
  ),
  'alfa-laval': profile(
    'Centrifuge World repairs Alfa Laval decanters and disc stack separators. A decanter uses a scroll inside a horizontal bowl to move solids. A disc stack separator uses closely spaced conical discs. The model on your nameplate helps us identify which assembly needs attention.',
    [
      machine(
        'decanter',
        'alfa-laval-lynx-300',
        'ALDEC G2 · ALDEC G3 · NX 314 · NX 418 · Lynx 300 · Foodec',
        'For wetter solids or rising torque, include the feed rate, bowl speed and differential speed. A decanter inspection covers the scroll flights, bowl, bearings and gearbox.',
        'archive',
        true,
      ),
      machine(
        'disc-stack',
        'separator-skid',
        'MAB · MMB · AFPX · BRPX 417',
        'For product carryover or an incomplete discharge, tell us the bowl type and what changed during the cycle. The bowl, disc pack, spindle and seals are the starting points for inspection.',
      ),
    ],
    'alfa-bowl-inspection',
    'scroll-conveyor',
    'centrifuge-inspection',
  ),
  ametek: profile(
    'Centrifuge World services Ametek basket centrifuges, including equipment with a Tolhurst nameplate. A basket may be suspended from above or supported from below. The support layout, basket dimensions and discharge arrangement help identify the spindle, bearing and drive parts for a repair.',
    [
      machine(
        'basket',
        'ametek-basket',
        'Tolhurst · Batch-O-Matic',
        'If the basket moves unevenly during spin-up, include the suspension layout and whether the vibration began after a change to the load or filter cloth.',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'machined-shafts',
  ),
  andritz: profile(
    'Centrifuge World repairs Andritz decanters, basket centrifuges, peelers, pushers and disc stack separators. The model and discharge mechanism distinguish these machines. A D-series decanter moves solids with a scroll, while HZ and SZ filters use different mechanisms to remove cake from a basket.',
    [
      machine(
        'decanter',
        'andritz-drive',
        'D5 · D5LL · D7 · D Series Plus',
        'Record whether the process separates one liquid or two. The number of outlets, gearbox ratio and drive arrangement help define the inspection.',
        'archive',
        true,
      ),
      machine(
        'basket',
        'basket-pair',
        'VZU',
        'A vertical basket can discharge through the bottom. Note the basket diameter, cloth arrangement and whether the problem occurs during filling, spinning or discharge.',
        'example',
      ),
      machine(
        'peeler',
        'krauss-maffei-peeler',
        'HZ · HZ Ph',
        'The knife removes cake in batches. An uneven layer left behind after peeling helps locate wear at the knife edge, linkage or basket lining.',
      ),
      machine(
        'pusher',
        'krauss-maffei-pusher',
        'SZ · SZ 21 · SZ 40',
        'A reciprocating pusher moves solids along the screen. For uneven delivery, include the stage count and any recorded change in stroke rate.',
      ),
      machine(
        'disc-stack',
        'disc-separator',
        'Frautech',
        'Include the separator designation and bowl number. Describe which liquid outlet shows carryover and how often the bowl discharges.',
        'example',
      ),
    ],
    'andritz-decanter',
    'pusher-screen',
    'rotor-test',
  ),
  'atm-delaval': profile(
    'Centrifuge World handles repair inquiries for ATM baskets and legacy DeLaval equipment, including NX decanters. A photograph of the full nameplate helps distinguish older machines with similar markings. Include the basket diameter and depth, how the basket is supported and where the solids leave the machine.',
    [
      machine(
        'basket',
        'delaval-basket',
        'Mark III · AT&M',
        'Confirm whether the wall is perforated and how the drive is mounted. For vibration complaints, note the stage of the batch cycle when the vibration first appeared.',
      ),
      machine(
        'decanter',
        'open-decanter',
        'DeLaval NX 214',
        'A legacy DeLaval NX plate identifies a horizontal decanter. The full model suffix and gearbox number distinguish the rotating assembly from other NX configurations.',
        'example',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'roller-bearings',
  ),
  bird: profile(
    'Centrifuge World repairs Bird decanters and rebuilds their rotating assemblies. The bowl and scroll have separate wear surfaces, so the condition of one does not tell the whole story. Send the series, gearbox data and a description of any change in vibration or solids discharge.',
    [
      machine(
        'decanter',
        'bird-housing',
        'HB-2500 · HB series · CB series',
        'A solid bowl and a screen bowl require different inspections. Include the bowl style and any history of scroll hardfacing or wear protection at the solids ports.',
      ),
    ],
    'decanter-rebuild',
    'scroll-conveyor',
    'rebuilt-scroll',
  ),
  bock: profile(
    'For a Bock spin dryer, Centrifuge World starts with the basket, support and drive arrangement. Send the nameplate and the inside diameter of the basket so the team can review the machine. The material being dried also matters when assessing wear on the perforations.',
    [
      machine(
        'basket',
        'basket-pair',
        'FP-90',
        'Note whether the dryer uses a removable basket and how the load is transferred. Include any history of contact between the basket and the outer casing.',
        'example',
      ),
    ],
    'perforated-basket',
    'machined-shafts',
    'roller-bearings',
  ),
  broadbent: profile(
    'Centrifuge World reviews Broadbent decanters and basket centrifuges for repair. A horizontal decanter has a bowl and screw conveyor. A sugar centrifugal uses a rotating basket. Tell us whether your machine runs in batches or continuously and how it discharges the solids.',
    [
      machine(
        'decanter',
        'broadbent-drive',
        'Solid bowl · Screen bowl',
        'Include the bowl diameter and the type of discharge end. A screen section adds a filtration surface to the bowl and scroll inspection.',
      ),
      machine(
        'basket',
        'broadbent-basket',
        'Batch · Continuous sugar centrifugal',
        'For sugar duty, identify the screen type and whether the change is in sugar moisture, crystal loss or vibration during loading.',
      ),
    ],
    'open-decanter',
    'perforated-basket',
    'rotor-inspection',
  ),
  'carl-padberg': profile(
    'Centrifuge World reviews Carl Padberg equipment by rotor design. A CEPA tubular centrifuge uses a tall narrow bowl to separate fine particles, while an open basket holds a batch of material. Include the rotor designation as well as the model on the main housing.',
    [
      machine(
        'tubular',
        'cepa-housing',
        'CEPA Z series',
        'Send the cylinder designation, feed arrangement and the product being clarified. The bowl and its upper and lower supports are specific to the rotor design.',
      ),
      machine(
        'basket',
        'cepa-baskets',
        'TZ · GZ series',
        'Confirm whether the basket is removable, how the material drains and how the basket attaches to the spindle. Include the liner size if available.',
        'example',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'machined-shafts',
  ),
  carr: profile(
    'For a Carr Powerfuge, Centrifuge World reviews the process bowl, drive and solids collection system together. A model number from the control cabinet alone may identify only the skid. Send the centrifuge nameplate and describe the point in the separation cycle where performance changed.',
    [
      machine(
        'tubular',
        'carr-powerfuge',
        'Powerfuge P12',
        'Include the bowl identifier and whether the issue appears during clarification or solids removal. List any recent changes to the scraping mechanism or seal assembly.',
      ),
    ],
    'roller-bearings',
    'separator-parts',
    'separator-skid',
  ),
  centriquip: profile(
    'Centrifuge World evaluates Centriquip decanters for bowl, conveyor and drive repair. The drive at the end of the bowl controls the speed difference between the bowl and the scroll. Include both equipment plates if the original gearbox or motor has been replaced.',
    [
      machine(
        'decanter',
        'decanter-skid',
        'Horizontal solid bowl',
        'Note which end of the frame vibrates and whether the issue coincides with rising torque. Include the drive layout and any recorded differential speed alarms.',
        'example',
      ),
    ],
    'open-decanter',
    'decanter-bowl',
    'drive-flange',
  ),
  centrisys: profile(
    'Centrifuge World repairs Centrisys decanters used in dewatering and thickening. A change in discharge consistency can reflect either the process or the condition of the rotating assembly. Include the machine series, feed concentration and any recent changes to torque or vibration.',
    [
      machine(
        'decanter',
        'centrisys-bowl',
        'CS series · THK series',
        'For a thickener, send the target solids concentration. For dewatering, include cake moisture and centrate clarity. Identify the backdrive when reporting a speed alarm.',
      ),
    ],
    'open-decanter',
    'scroll-conveyor',
    'rotor-test',
  ),
  contrubex: profile(
    'Look for CONTURBEX on the machine plate. This screen scroll centrifuge moves solids over a rotating screen with a worm conveyor. Centrifuge World uses the screen designation, conveyor details and product size to review wear, reduced drainage and loss of solids through the screen.',
    [
      machine(
        'scroll',
        'siebtechnik-centrifuge',
        'CONTURBEX · Worm screen',
        'The screen opening and the clearance between the worm and screen affect separation. Include the screen specification and the location of any worn flights.',
        'example',
      ),
    ],
    'pusher-screen',
    'machined-shafts',
    'roller-bearings',
  ),
  derrick: profile(
    'Centrifuge World repairs Derrick decanters used in drilling fluid and solids control systems. Abrasive solids can wear the scroll flights, feed zone and discharge ports. Include the machine series and whether the unit is removing low gravity solids or recovering weighting material.',
    [
      machine(
        'decanter',
        'derrick-assembly',
        'DE-1000 series',
        'Report the feed material, known wear protection and where solids have been escaping. Include the drive type and the alarm history for a machine that stalls under load.',
      ),
    ],
    'open-decanter',
    'scroll-conveyor',
    'drive-flange',
  ),
  'dorr-oliver-merco': profile(
    'Centrifuge World reviews Dorr-Oliver and Merco equipment by bowl design. A Merco nozzle separator discharges concentrated solids through nozzles. A horizontal decanter moves them with a conveyor. The bowl designation and outlet layout help the shop identify the correct assembly for inspection.',
    [
      machine(
        'disc-stack',
        'merco-separator',
        'Merco · Nozzle separator',
        'Record the nozzle count and size if known. Tell us whether the issue is loss of concentrate, a change in clarity or uneven discharge.',
      ),
      machine(
        'decanter',
        'open-decanter',
        '16L',
        'For a solid bowl machine, include the scroll and gearbox details. The bearing housings and bowl ends can help identify an older assembly.',
        'example',
      ),
    ],
    'separator-parts',
    'machined-shafts',
    'disc-separator',
  ),
  ellerwerk: profile(
    'Centrifuge World reviews Ellerwerk basket and peeler centrifuges for filtration and discharge problems. A vertical machine opens at the top. A horizontal peeler has a front door and a knife that removes cake from the basket. The axis and discharge method help identify the right parts.',
    [
      machine(
        'peeler',
        'ellerwerk-filter',
        '937 H',
        'For incomplete discharge, describe the layer left after peeling. Include any history of blade adjustment and the condition of the filter medium.',
      ),
      machine(
        'basket',
        'basket-pair',
        'Vertical basket',
        'Include the basket diameter, cloth attachment and whether the product leaves through the bottom or is lifted out from above.',
        'example',
      ),
    ],
    'perforated-basket',
    'open-peeler',
    'machined-shafts',
  ),
  'escher-wyss': profile(
    'Centrifuge World handles Escher Wyss pusher centrifuge inquiries by model and stage count. A pusher advances successive rings of solids along a screen while liquid drains through it. Note whether the change is in cake travel, discharge moisture or the motion of the pusher.',
    [
      machine(
        'pusher',
        'escher-wyss-pusher',
        'P series · P 360/2',
        'The screen, pusher plate and reciprocating drive form one discharge system. Include the screen slot size, number of stages and any recorded stroke alarms.',
      ),
    ],
    'heinkel-filter',
    'pusher-screen',
    'roller-bearings',
  ),
  ferrum: profile(
    'Centrifuge World evaluates Ferrum basket, peeler and pusher centrifuges. The discharge system is the quickest way to tell the families apart. A horizontal peeler cuts cake from a basket in batches. A pusher advances solids continuously, and a vertical machine loads from above.',
    [
      machine(
        'basket',
        'ferrum-vertical',
        'VBC · VBC-S',
        'Describe how the basket unloads and how the cloth is secured. Note any heel left behind after a batch.',
      ),
      machine(
        'peeler',
        'ferrum-housing',
        'Horizontal batch filter',
        'Include the blade style and whether the knife completes its normal travel. Note the location of any uneven cake remaining on the cloth.',
        'example',
      ),
      machine(
        'pusher',
        'ferrum-pusher',
        'P 32 · P 50',
        'Send the number of stages and the product crystal size. Screen wear and changing stroke can both affect final moisture.',
      ),
    ],
    'basket-pair',
    'pusher-screen',
    'open-peeler',
  ),
  flottweg: profile(
    'Centrifuge World reviews Flottweg decanters and disc stack separators. A Tricanter separates two liquid phases and a solids stream in one horizontal machine. A disc separator has a vertical bowl. Tell us which outlet has changed and whether the unit is clarifying, dewatering or separating liquids.',
    [
      machine(
        'decanter',
        'flottweg-decanter',
        'Z series · C series · P5 · Tricanter',
        'For a three-phase unit, describe the light and heavy liquid streams separately. Include the scroll torque and any change in solids dryness alongside the outlet results.',
        'archive',
        true,
      ),
      machine(
        'disc-stack',
        'separator-housing',
        'AC series',
        'Include the bowl code and whether the change occurs before or after a discharge. Outlet quality and discharge timing help distinguish between feed and bowl issues.',
        'example',
      ),
    ],
    'open-decanter',
    'scroll-conveyor',
    'disc-separator',
  ),
  heine: profile(
    'Centrifuge World reviews Heine basket centrifuges by basket size and construction. The perforated wall supports the filter medium as liquid drains through the basket. A photograph of the rim, support columns and drive helps the shop distinguish the assembly from machines with similar names.',
    [
      machine(
        'basket',
        'heine-basket',
        '850 × 400 mm basket',
        'Include the diameter and depth separately. For a damaged basket, identify whether the affected area is at the rim, hub, wall or cloth attachment.',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'machined-shafts',
  ),
  heinkel: profile(
    'Centrifuge World reviews Heinkel peelers, inverting filter centrifuges and vertical baskets. A peeler uses a knife to remove cake. An inverting filter turns the cloth inside out to release solids. Identifying the discharge mechanism helps narrow the inspection to the correct moving parts.',
    [
      machine(
        'peeler',
        'open-peeler',
        'Horizontal peeler',
        'Note whether cake remains across the entire basket or in a band. The pattern helps identify where to check knife travel, cloth support and the residual heel.',
        'example',
      ),
      machine(
        'inverting',
        'heinkel-filter',
        'HF · HF-600.1',
        'Include the full HF designation and when the fault occurs during cloth inversion or return. The cloth, support and moving shaft all affect discharge.',
        'example',
      ),
      machine(
        'basket',
        'basket-pair',
        'Vertical top discharge',
        'Tell us if the load is lifted out in a bag or removed another way. Include the support arrangement and the basket diameter.',
        'example',
      ),
    ],
    'heinkel-hf-plate',
    'perforated-basket',
    'roller-bearings',
  ),
  heraeus: profile(
    'For a Heraeus laboratory centrifuge, contact Centrifuge World to confirm service availability for your exact model before arranging shipment. The centrifuge and the removable rotor have separate identifiers. Include both, along with the application and any fault message shown on the display.',
    [
      machine(
        'lab',
        'lab-rotor',
        'Multifuge · Heraeus',
        'The main instrument plate identifies the centrifuge. A second designation identifies the rotor. Include both codes, any bucket or adapter details and the service history for review.',
        'example',
      ),
    ],
    'eppendorf-5810r',
    'lab-tube-rotor',
  ),
  'hutchison-hayes': profile(
    'Centrifuge World repairs Hutchison Hayes decanters for solids control and industrial separation. The model on the frame and the drive end configuration help identify the rotating assembly. Tell us about the product, recent throughput and any vibration or gearbox alarms recorded during operation.',
    [
      machine(
        'decanter',
        'hayes-decanter',
        'HH 5500',
        'Abrasive feeds can wear the feed zone, flights and discharge ports at different rates. Include the bowl material and any prior conveyor rebuilds.',
      ),
    ],
    'open-decanter',
    'scroll-conveyor',
    'rotor-test',
  ),
  ihi: profile(
    'Centrifuge World reviews IHI horizontal decanters and vertical basket centrifuges. The decanter uses a screw conveyor to transport settled solids. A basket filters liquid through its wall. Include the exact model suffix and a photo of the complete machine to identify its drive and discharge arrangement.',
    [
      machine(
        'decanter',
        'open-decanter',
        'HS-L · ISC-H',
        'Include the gear ratio if available, plus the solids discharge condition. A rise in torque and a change in clarity point to different inspection questions.',
        'example',
      ),
      machine(
        'basket',
        'ihi-basket',
        'Guinard H type',
        'Describe how the basket discharges its cake and the point in the cycle where the fault appears. Include the filter medium and basket height.',
      ),
    ],
    'perforated-basket',
    'machined-shafts',
    'rotor-inspection',
  ),
  ketema: profile(
    'Centrifuge World reviews Ketema basket centrifuges, including units with legacy Tolhurst markings. Basket diameter, support style and the unloading mechanism help identify replacement components. Include any earlier changes to the motor or suspension and describe whether the problem occurs during acceleration, filtration or discharge.',
    [
      machine(
        'basket',
        'ketema-basket',
        'Ketema · Tolhurst',
        'Send details of the support columns, spindle and drive location. A photo of the whole frame helps distinguish machines with similar basket dimensions.',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'roller-bearings',
  ),
  'khd-humboldt': profile(
    'Centrifuge World reviews KHD Humboldt decanters by bowl style and drive configuration. On an older machine, the frame plate may identify the original build while a replacement gearbox carries a different number. Include both and describe what has changed in the solids or liquid discharge.',
    [
      machine(
        'decanter',
        'khd-decanter',
        'Humboldt · Humboldt-Wedag',
        'Record whether the machine uses a solid bowl or a screen section. Include any changes to the differential drive and the last known scroll repair.',
      ),
    ],
    'open-decanter',
    'decanter-bowl',
    'khd-drive',
  ),
  'krauss-maffei': profile(
    'Centrifuge World reviews Krauss-Maffei filters by series. HZ identifies a horizontal peeler, SZ a pusher and VZU a vertical basket centrifuge. The series prefix helps distinguish a blade or linkage problem from a stroke issue or a fault during vertical basket discharge.',
    [
      machine(
        'peeler',
        'krauss-maffei-peeler',
        'HZ 125 · HZ 630 · HZ Ph',
        'Record where the knife stops and what remains on the cloth. Include the full series suffix and product contact material.',
      ),
      machine(
        'pusher',
        'krauss-maffei-pusher',
        'SZ 21 · SZ 40 · SZ 51 · SZ 70',
        'Include the number of stages, slot width and any changes to the pusher stroke. Loss of fines and wet cake are different symptoms.',
      ),
      machine(
        'basket',
        'basket-pair',
        'VZU',
        'For a vertical bottom discharge machine, note the discharge opening, cloth arrangement and whether the issue occurs during cake removal.',
        'example',
      ),
    ],
    'heinkel-filter',
    'pusher-screen',
    'open-peeler',
  ),
  podbielniak: profile(
    'Centrifuge World reviews Podbielniak centrifugal extractors for rotor, bearing and seal work. A POD brings two liquid phases into contact inside a rotating assembly and separates them again. Describe which phase shows carryover and whether the change coincides with leakage or a change in vibration.',
    [
      machine(
        'extractor',
        'pod-rotor',
        'POD · Liquid-liquid extraction',
        'Identify both liquids and the wetted materials. Include the rotor designation, inlet and outlet arrangement and the location of any seal leakage.',
      ),
    ],
    'machined-shafts',
    'shop-floor',
    'decanter-rebuild',
  ),
  'rousselet-robatel': profile(
    'Centrifuge World reviews Rousselet Robatel baskets, horizontal peelers, centrifugal decanters and liquid extraction equipment. The process tells us which design to look for. Filtration leaves cake on a medium, sedimentation collects solids in a bowl, and an extractor handles two liquid phases.',
    [
      machine(
        'basket',
        'robatel-basket',
        'DTS · Vertical basket',
        'Tell us how the filter bag is removed and whether the product drains slowly or remains in the basket after discharge.',
      ),
      machine(
        'peeler',
        'open-peeler',
        'EHBL',
        'For a batch peeler, include the blade arrangement, cloth type and the stage at which the cake stops moving.',
        'example',
      ),
      machine(
        'vertical',
        'machined-shafts',
        'Semi-continuous centrifugal decanter',
        'A settling bowl collects solids until discharge. Identify whether solids are removed with a liner or scraper and how often the machine is emptied.',
        'shop',
      ),
      machine(
        'extractor',
        'robatel-bxp-plate',
        'BXP · BXP-800',
        'Give the number of extraction stages and which liquid outlet shows contamination. The full equipment code identifies the contactor size.',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'roller-bearings',
  ),
  sanborn: profile(
    'Centrifuge World reviews Sanborn basket centrifuges for drainage, solids collection and drive problems. Perforated baskets let liquid pass through a filter medium. Lined bowls collect settled solids for removal. A photo of the basket interior helps distinguish the two arrangements before the shop quotes work.',
    [
      machine(
        'basket',
        'sanborn-basket',
        'Perforated basket',
        'Include the diameter, depth, perforation pattern and liner details. Note whether slower drainage started after a material or filter change.',
      ),
      machine(
        'vertical',
        'sanborn-centrifuge',
        'LiquaPac HS',
        'Identify the liner and feed arrangement. If solids are escaping with the liquid, include the material being removed and the interval between cleanouts.',
        'example',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'roller-bearings',
  ),
  sharples: profile(
    'Centrifuge World repairs Sharples decanters and basket centrifuges and reviews legacy tubular bowl inquiries. A P-series decanter has a horizontal scroll. A basket holds a batch of material, while a Super Centrifuge uses a narrow vertical tube. An original plate helps identify an older machine.',
    [
      machine(
        'decanter',
        'sharples-decanter',
        'P-3400 · P-5000 · P-5400 · PM-75000',
        'A rebuilt scroll or replacement drive can change the parts required. Include the gearbox plate and any previous bowl or conveyor repair records.',
      ),
      machine(
        'basket',
        'basket-pair',
        'Mark III',
        'Include the basket size and describe the suspension, perforations and method of unloading. Confirm the manufacturer as well as the Mark designation.',
        'example',
      ),
      machine(
        'tubular',
        'cepa-housing',
        'Super Centrifuge · AS-26',
        'Include the tube number, feed arrangement and liquid outlet count so the shop can distinguish a clarifier from a separator.',
        'example',
      ),
    ],
    'sharples-rotor',
    'perforated-basket',
    'machined-shafts',
  ),
  siebtechnik: profile(
    'Centrifuge World reviews Siebtechnik screen scroll centrifuges, pushers and decanters. The discharge mechanism is a useful identifier. A screen scroll uses a worm, a pusher moves solids in successive strokes and a screen bowl decanter combines sedimentation with a final drainage section.',
    [
      machine(
        'scroll',
        'siebtechnik-centrifuge',
        'CONTURBEX',
        'Send the worm designation, screen opening and feed size. Loss of fines and excessive moisture call for different checks of the screen and conveyor.',
        'example',
      ),
      machine(
        'pusher',
        'pusher-screen',
        'SHS',
        'Include the stage count and any change in stroke or load. A photograph of the discharge end helps identify the screen sections.',
        'example',
      ),
      machine(
        'decanter',
        'open-decanter',
        'TURBOSCREEN',
        'Identify the screen section and solid bowl section separately. Report changes in both centrate clarity and final product moisture.',
        'example',
      ),
    ],
    'shop-floor',
    'rotor-inspection',
    'roller-bearings',
  ),
  tema: profile(
    'Centrifuge World reviews Tema machines by separation method and full series designation. A screen scroll transports solids with a worm, a pusher uses a reciprocating mechanism and a decanter first separates solids by settling. Include both maker names if the plate carries a joint designation.',
    [
      machine(
        'scroll',
        'tema-machine',
        'CONTURBEX · Screen scroll',
        'Include the screen profile and feed particle size. Tell us whether the problem is poor drainage, lost solids or uneven flow at the discharge.',
        'example',
      ),
      machine(
        'pusher',
        'pusher-screen',
        'SHS',
        'For a pusher, include the basket size, stage count and stroke history. Note any recent changes in the solids size distribution.',
        'example',
      ),
      machine(
        'decanter',
        'open-decanter',
        'TURBOSCREEN',
        'For a combined settling and screening unit, identify which liquid outlet shows the change and whether the final solids are wetter than usual.',
        'example',
      ),
    ],
    'shop-floor',
    'roller-bearings',
    'rotor-test',
  ),
  tolhurst: profile(
    'Centrifuge World repairs Tolhurst basket centrifuges with several support and discharge arrangements. A center-slung basket and a bottom discharge machine can have similar outer housings. Include the original maker plate, basket dimensions and a view of the supports to help identify the assembly.',
    [
      machine(
        'basket',
        'tolhurst-basket',
        'Center-slung · Bottom discharge',
        'Specify whether solids leave through an opening in the base or are lifted from above. Include the drive location and any history of spindle or suspension work.',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'machined-shafts',
  ),
  tomoe: profile(
    'Centrifuge World reviews Tomoe decanters and disc stack separators. A horizontal screw conveyor carries settled solids out of a decanter. A vertical disc bowl separates fine material over a stack of conical surfaces. Include the complete model designation and the number of liquid outlets.',
    [
      machine(
        'decanter',
        'tomoe-decanter',
        'TRH series',
        'For a torque or discharge problem, include the gearbox data, feed solids content and the difference between scroll and bowl speeds.',
      ),
      machine(
        'disc-stack',
        'disc-separator',
        'Disc type separator',
        'For a change in clarity, specify the duty, bowl type and solids discharge method. Include the bowl number if it differs from the machine plate.',
        'example',
      ),
    ],
    'open-decanter',
    'separator-parts',
    'rotor-inspection',
  ),
  'us-centrifuge': profile(
    'Centrifuge World reviews US Centrifuge decanters and vertical solid bowl machines. A decanter continuously conveys solids from a horizontal bowl. A vertical separator collects solids inside the bowl for periodic removal. Identify the cleaning mechanism and the contaminant being removed from the liquid.',
    [
      machine(
        'vertical',
        'duramatic-a420',
        'Duramatic A420',
        'Describe the cleaning cycle, including whether solids remain after discharge. Include the control panel fault message and the bowl size.',
      ),
      machine(
        'decanter',
        'us-decanter',
        'Horizontal scroll decanter',
        'Include the drive arrangement and any change in feed consistency. Note whether the solids discharge slowed at the same time that vibration increased.',
      ),
    ],
    'open-decanter',
    'scroll-conveyor',
    'roller-bearings',
  ),
  veronesi: profile(
    'Centrifuge World reviews Veronesi disc bowl separators by model, bowl number and application. A liquid separator may have separate light and heavy phase outlets as well as a solids discharge. Identify the affected outlet and tell us when the quality of the separation changed.',
    [
      machine(
        'disc-stack',
        'disc-separator',
        'SAL 210 · BSGAB 440',
        'Include the number of liquid phases, the bowl cleaning method and whether the symptom appears after a discharge cycle. Exact plate markings help identify older separator parts.',
        'example',
      ),
    ],
    'separator-skid',
    'centrifuge-inspection',
    'roller-bearings',
  ),
  'western-states': profile(
    'Centrifuge World reviews Western States basket centrifuges, including sugar centrifugals. A batch machine fills, spins and discharges in cycles. A continuous machine receives product throughout separation. The basket design and unloading method determine which screen, support and drive components need inspection.',
    [
      machine(
        'basket',
        'western-states-perforated',
        'Batch · Continuous sugar centrifugal',
        'For a batch machine, describe the point in the cycle when vibration starts. For continuous service, include the screen specification and any change in product moisture.',
      ),
    ],
    'western-states-basket',
    'basket-pair',
    'machined-shafts',
  ),
  westfalia: profile(
    'Centrifuge World repairs GEA Westfalia disc stack separators and decanters. An HSA separator has a vertical bowl and a disc pack. A UCD decanter uses a horizontal bowl and scroll. Include the complete model suffix because similar housings can contain different bowl and discharge arrangements.',
    [
      machine(
        'disc-stack',
        'westfalia-separator',
        'HSA 200 · OSE · OSC · RSE · GSE',
        'Tell us whether the machine clarifies one liquid or separates two. For a self-cleaning bowl, include the discharge sequence and any visible loss of product.',
      ),
      machine(
        'decanter',
        'open-decanter',
        'UCD · CC · CF',
        'Include the bowl size, gearbox identification and drive type. Describe changes in torque, outlet clarity or cake moisture since the last service.',
        'example',
      ),
    ],
    'separator-skid',
    'centrifuge-inspection',
    'machined-shafts',
  ),
}

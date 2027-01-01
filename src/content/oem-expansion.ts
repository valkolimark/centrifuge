import { machine, profile, type Profile } from './equipment'

// Manufacturer records and aliases are in data/oem-brands.json. The review CSV records photo and product sources.
export const additionalProfiles: Record<string, Profile> = {
  flsmidth: profile(
    'FLSmidth centrifuge inquiries can include legacy Decanter Machine Inc. equipment. Look for a DMI plate and check whether the bowl has a screen section. Fine coal machines can use a scroll inside a perforated basket, while a coarse coal unit can move product by vibration. Start with the discharge mechanism on your machine.',
    [
      machine(
        'decanter',
        'dmi-fls-1860',
        'DMI 1860 · Solid bowl · Screenbowl',
        'The DMI 1860 pictured here has a solid bowl. A screen bowl adds a drainage section. Tell us which design is on your line and where fines appear in the liquid outlets.',
        'archive',
      ),
      machine(
        'scroll',
        'fls-hfc1300',
        'HFC 1300 · Fine coal · Scrolled basket',
        'Include the shaft orientation, basket dimensions, opening size and scroll number. The fine coal line includes horizontal and vertical layouts.',
        'archive',
      ),
      {
        ...machine(
          'vibratory',
          'fls-vm-exterior',
          'VM 1400 · VM 1500 · VM 1650 · Vibrating basket',
          'The VM series uses a horizontal vibrating basket for coarse coal. Record the drive and vibration unit numbers separately. Note whether moisture or vibration changed after a screen change or a change in feed size.',
        ),
        detailImage: 'fls-vm-basket',
      },
    ],
    'scroll-conveyor',
    'drive-inspection',
    'open-decanter',
  ),
  'spx-flow': profile(
    'A Seital plate on an SPX FLOW separation skid identifies the separator. The skid may also carry a different process equipment name. For a dairy clarifier or cream separator, the bowl code helps distinguish how the machine handles solids and where the liquid streams leave.',
    [
      machine(
        'disc-stack',
        'seital-se75x',
        'Seital SE series · SE75X · Self-cleaning separator',
        'Send the complete SE code and the number stamped on the bowl. Record whether the issue is loss of cream, cloudy discharge or product escaping during an ejection.',
        'archive',
      ),
    ],
    'separator-skid',
    'centrifuge-inspection',
    'roller-bearings',
  ),
  hiller: profile(
    'Hiller DecaPress centrifuges use a horizontal bowl and scroll for continuous separation. A two-phase machine produces liquid and dewatered solids. A three-phase version has a second liquid outlet. Identify the number of outlets and the drive arrangement before requesting a repair estimate.',
    [
      machine(
        'decanter',
        'hiller-decapress-dp45',
        'DecaPress · DP series · DP45',
        'A high torque alarm and wetter cake can have different causes. Include the DP model suffix, normal differential speed and changes to feed concentration or polymer use.',
        'archive',
        true,
      ),
    ],
    'scroll-conveyor',
    'drive-flange',
    'open-decanter',
  ),
  pieralisi: profile(
    'A Pieralisi olive oil line can have two different centrifuges working in sequence. A horizontal decanter separates the paste into product streams. A vertical separator removes residual water and fine material from the oil. Identify which outlet first showed a change in clarity or yield.',
    [
      machine(
        'decanter',
        'pieralisi-m3',
        'M3 · SPI · JUMBO · Baby',
        'Include the paste feed rate and whether the machine separates one or two liquids. Describe oil loss in the pomace separately from solids passing into the oil.',
        'archive',
      ),
      machine(
        'disc-stack',
        'pieralisi-bravo',
        'BRAVO · Vertical oil separator',
        'Identify the bowl and its cleaning arrangement. Note whether the oil turns cloudy throughout the run or just after a bowl discharge.',
        'archive',
      ),
    ],
    'scroll-conveyor',
    'open-decanter',
    'disc-separator',
  ),
  'comi-condor': profile(
    'Comi-Condor filter centrifuges include vertical baskets, horizontal peelers and inverting filters. The CF-400 pictured here is a vertical basket machine. To identify a horizontal unit, check the original documentation for a scraping knife or a cloth that turns inside out during discharge.',
    [
      machine(
        'basket',
        'comi-cf-400',
        'CF-400 · Vertical basket',
        'A photo of the lid and supports helps identify the arrangement. Include basket dimensions, cloth details and how solids leave the basket after washing.',
        'archive',
      ),
      machine(
        'peeler',
        'comi-horizontal-peeler',
        'HX/L/S · Horizontal peeler',
        'Note where cake remains after the knife stroke and whether filtration has slowed. A rotary siphon, if fitted, changes the filtrate path.',
        'archive',
      ),
      machine(
        'inverting',
        'comi-ht-gmp',
        'HT/GMP · Inverting filter',
        'Describe when the cloth stops moving during inversion or return. Provide the cloth dimensions and the shaft or actuator designation from the equipment record.',
        'archive',
      ),
    ],
    'comi-cf-lid',
    'basket-pair',
    'perforated-basket',
    'machined-shafts',
  ),
  'mitsubishi-kakoki': profile(
    'A Mitsubishi Kakoki Selfjector is a vertical disc stack separator used for duties such as marine oil purification. The DZ vane decanter belongs to a different family of horizontal machines. The SJ or DZ prefix on the nameplate is the first clue when requesting service.',
    [
      machine(
        'disc-stack',
        'mitsubishi-sj10f',
        'Selfjector · SJ10F · SJ-H',
        'Include the oil service, bowl number and observed discharge sequence. Report oil found at the water outlet separately from leakage at the bowl casing.',
        'archive',
      ),
      machine(
        'decanter',
        'mitsubishi-dz',
        'DZ · Vane decanter',
        'The DZ has a distinctive feed arrangement. Record the model suffix, solids loading and the condition of both discharge streams. The illustration shows the basic decanter layout.',
        'archive',
      ),
    ],
    'mitsubishi-sj-plate',
    'open-decanter',
    'rotor-inspection',
  ),
  pennwalt: profile(
    'A Pennwalt plate may identify a horizontal Super-D-Canter or a tall Super Centrifuge. The first uses a scroll to carry solids out continuously. The second collects material inside a narrow tube. On an older machine, include any Sharples markings alongside the Pennwalt model number.',
    [
      machine(
        'decanter',
        'pennwalt-p3400',
        'Super-D-Canter · P-3400 · P series',
        'Photograph the frame and gearbox plates separately. A replacement gearbox may have its own serial number and ratio, especially on a unit rebuilt several times.',
        'archive',
      ),
      machine(
        'tubular',
        'pennwalt-as26',
        'Super Centrifuge · AS-26 · Tubular bowl',
        'Identify the removable cylinder and the number of liquid outlets. Include any separate numbers on the upper drive and bottom support.',
        'archive',
      ),
    ],
    'sharples-decanter',
    'scroll-conveyor',
    'roller-bearings',
  ),
  sweco: profile(
    'The SWECO CD600 shown here is a horizontal decanter. The 414 and 518 decanters also recover solids from drilling fluids using a horizontal bowl and conveyor. A circular vibratory separator may stand nearby on the same line. Send a photo of the complete machine and its plate so the shop can identify the decanter and drive.',
    [
      machine(
        'decanter',
        'sweco-cd600',
        'CD600 · 414 · 518',
        'Specify whether the machine recovers weighting material or removes fine solids. Include the motor and gearbox numbers, the feed density and any history of abrasive wear.',
        'archive',
      ),
    ],
    'decanter-bowl',
    'drive-flange',
    'open-decanter',
  ),
  'baker-perkins': profile(
    'The Baker Perkins name appears on equipment with very different duties. A pusher separates crystals from liquid on a screen. A Podbielniak extractor transfers material between two liquids. Photograph the equipment tag and connections so the shop can tell which assembly your request concerns.',
    [
      machine(
        'pusher',
        'baker-perkins-pusher',
        'S-8 · Pusher centrifuge',
        'The machine shown is an 18-inch pusher. For an S-8 or another size, include the model plate, number of basket stages and screen slot width.',
        'archive',
      ),
      machine(
        'extractor',
        'baker-perkins-pod',
        'Podbielniak · POD',
        'Include the rotor size and the number of feed and discharge connections. Identify the liquid stream showing carryover and where any seal leakage first appeared.',
        'archive',
      ),
    ],
    'heinkel-filter',
    'machined-shafts',
    'pusher-screen',
  ),
  lemitec: profile(
    'Lemitec MD centrifuges are small continuous decanters used for development and pilot work. A rotating bowl settles solids and a scroll conveys them out. The model, feed system and drive details help distinguish a separation problem from a mechanical fault on a compact test unit.',
    [
      machine(
        'decanter',
        'lemitec-lab-decanter',
        'MD 60 · MD 80 · MD 100',
        'The unit shown is in the Lemitec test lab in Berlin. Include the MD designation from your machine, the test material, approximate flow and any change to differential speed.',
        'archive',
      ),
    ],
    'open-decanter',
    'rotor-test',
    'scroll-conveyor',
  ),
  stork: profile(
    'Older sugar equipment may carry a Stork or Stork-Werkspoor plate. A continuous centrifugal separates crystals from mother liquor as the product moves along a screened basket. Identify the maker of the complete machine as well as the screen supplier when asking about replacement components.',
    [
      machine(
        'basket',
        'basket-pair',
        'Stork-Werkspoor Sugar · Continuous centrifugal',
        'Identify the basket profile and screen mounting from a drawing. A replacement screen can carry a different trade name. Include the drive number and how the crystals discharge.',
        'example',
      ),
    ],
    'perforated-basket',
    'machined-shafts',
    'roller-bearings',
  ),
  kubota: profile(
    'Kubota industrial dewatering centrifuges separate water from sludge in a rotating bowl. The shape of that bowl and the screw conveyor help identify the assembly. A machine used in a treatment plant needs different identification details from a Kubota laboratory instrument with a removable rotor.',
    [
      machine(
        'decanter',
        'kubota-centrimaster',
        'Sludge dewatering · Cylindrical bowl',
        'Send the model and arrangement drawing if available. Note the feed solids concentration and whether the change appeared in the centrate, the cake or the conveyor load.',
        'archive',
      ),
    ],
    'scroll-conveyor',
    'open-decanter',
    'drive-flange',
  ),
  haus: profile(
    'HAUS makes horizontal decanters for duties such as wastewater dewatering and vertical separators for processes including dairy separation. The DDE and MAXCREAM names identify different assemblies. Send the full designation and the product being processed so the shop can distinguish the bowl and drive layout.',
    [
      machine(
        'decanter',
        'haus-dde-decanters',
        'DDE 2342 · DDE 3542',
        'For dewatering service, include the feed solids, the normal cake condition and any recorded change in torque. Note wear at the feed zone or discharge ports from the last inspection.',
        'archive',
      ),
      machine(
        'disc-stack',
        'haus-maxcream-30t',
        'MAXCREAM series · 30T',
        'Report a loss of cream concentration separately from product lost during discharge. Include the bowl number and the cleaning cycle in use.',
        'archive',
      ),
    ],
    'open-decanter',
    'separator-parts',
    'disc-separator',
  ),
  'polat-makina': profile(
    'Polat Makina olive oil lines can pair a decanter with a disc stack separator. The horizontal machine separates olive paste, while the vertical separator polishes the oil. A sample result from each stage helps identify where product loss or excess water first appeared.',
    [
      machine(
        'decanter',
        'polat-olive-decanter',
        'Olive paste decanter',
        'Include the feed rate, paste condition and the number of liquid outlets. Note whether the change followed a shift in fruit characteristics or a repair to the conveyor.',
        'archive',
      ),
      machine(
        'disc-stack',
        'polat-oil-separator',
        'Vertical oil separator',
        'Identify the bowl type and the outlet carrying water or solids. Include information about deposits or blockage seen during the last scheduled cleaning.',
        'archive',
      ),
    ],
    'open-decanter',
    'scroll-conveyor',
    'roller-bearings',
  ),
  trucent: profile(
    'Trucent equipment includes CentraSep solids removal systems and disc stack separators. The first collects and discharges settled material from a bowl. A disc stack provides additional settling surfaces to separate fine material or liquids. Identify the bowl style and how the system removes solids.',
    [
      machine(
        'vertical',
        'centrasep-cs2006',
        'CentraSep CS-2006 · S Series',
        'Describe the material recovered and the automatic cleanout sequence. Include the timing of the last discharge and whether the machine left solids behind.',
        'archive',
      ),
      machine(
        'disc-stack',
        'trucent-dx',
        'CentraSep DX · Liquid clarification · Three-phase separator',
        'Identify the number of liquid streams and the type of bowl discharge. Include the condition of each outlet before and after the last cleaning.',
        'archive',
      ),
    ],
    'separator-skid',
    'centrifuge-inspection',
    'roller-bearings',
  ),
  'industrial-fluid-systems': profile(
    'An Industrial Fluid Systems oil purification skid can carry two different plates. One identifies the assembled system and another identifies the centrifuge installed on it. Include both when requesting service. The separator maker, model and bowl number determine which rotating parts fit the machine.',
    [
      machine(
        'disc-stack',
        'ifs-mab102-skid',
        'IFS oil purification skid · MAB 102 micro skid',
        'Identify the separator separately from the pumps, heater and controls. Note whether the oil shows residual water or suspended material and list the alarms displayed on the skid.',
        'archive',
      ),
    ],
    'separator-parts',
    'separator-skid',
    'roller-bearings',
  ),
  'bp-littleford': profile(
    'B&P Littleford supplies centrifugal equipment for liquid extraction and solids filtration. A Podbielniak contactor mixes and separates two liquid streams inside a rotor. A pusher removes solids along a screen. Start a service inquiry with the process duty and the complete equipment plate.',
    [
      machine(
        'extractor',
        'bp-pod-d36',
        'Podbielniak D36 · Liquid-liquid contactor',
        'Identify the rotor designation and wetted materials. A change in outlet composition and a leak at the rotating connection require different inspection details.',
        'archive',
      ),
      machine(
        'pusher',
        'bp-littleford-pusher',
        'Continuous pusher centrifuge',
        'Include the number of stages, the screen specification and the observed cake thickness. Record whether the stroke changed before or after solids stopped moving.',
        'archive',
      ),
    ],
    'siebtechnik-centrifuge',
    'roller-bearings',
    'shop-welding',
  ),
  'mi-swaco': profile(
    'The M-I SWACO 414 is a decanter used to recover barite from drilling fluids. A scroll moves the settled material through a horizontal bowl. For a repair inquiry, identify the machine by its own plate and describe whether the change is in solids recovery, vibration or drive load.',
    [
      machine(
        'decanter',
        'swaco-414',
        '414 · 414 HV · 518',
        'On a rig with two centrifuges, identify which stage is affected. Include the drive package, bowl speed and feed density on the service record, along with any previous scroll repairs.',
        'archive',
      ),
    ],
    'swaco-414-drive',
    'open-decanter',
    'scroll-conveyor',
    'rotor-inspection',
  ),
  'nov-brandt': profile(
    'The NOV Brandt HS-3400 is a horizontal decanter used in drilling fluid solids control. The open machine below shows the bowl, pulley end and supports. Include the drive variant and the complete model number when requesting an inspection of a Brandt rotating assembly.',
    [
      machine(
        'decanter',
        'brandt-hs3400',
        'HS-3400 · HS-3400 VS',
        'Specify the speed control arrangement and any drive alarm codes. Report which end shows vibration and whether it first appeared with the machine unloaded or processing drilling fluid.',
        'archive',
      ),
    ],
    'brandt-hs3400-bowl',
    'brandt-hs3400-pulley',
    'open-decanter',
    'drive-flange',
  ),
  'gn-solids-control': profile(
    'The GN name appears on drilling fluid decanters and on separation systems that treat oily sludge. GNLW identifies a horizontal decanter. GNSD identifies a disc separator. Tell us whether your unit is recovering solids, clarifying a liquid or splitting oil and water from solids.',
    [
      machine(
        'decanter',
        'gn-gnlw363',
        'GNLW363 · GNLW series',
        'Include the full drive suffix. For a three-phase installation, identify which liquid carries excess solids and whether the solids still contain recoverable oil.',
        'archive',
        true,
      ),
      machine(
        'disc-stack',
        'gn-gnsd225',
        'GN Separation · GNSD225',
        'Send the plate from the separator itself and identify the feed upstream of the bowl. Describe the affected outlet and whether water or solids are crossing into the oil.',
        'archive',
      ),
    ],
    'open-decanter',
    'separator-parts',
    'rotor-test',
  ),
  elgin: profile(
    'Elgin Separation Solutions supplies ESS decanters for fluid processing and CMI basket centrifuges for mineral dewatering. The material being separated helps identify the machine. An oilfield decanter, a fine coal screen scroll and a vibrating basket have different drives and solids discharge mechanisms.',
    [
      machine(
        'decanter',
        'elgin-1967-hd',
        '1967 HD Slimline · ESS-936HD2 · ESS-1450HD2',
        'Identify the bowl size and drive package. Include the feed solids content, torque history and the location of any wear along the conveyor.',
        'archive',
      ),
      machine(
        'scroll',
        'cmi-ebr-base',
        'CMI · EBR 42B · EBW',
        'The rotating screen and scroll have separate wear surfaces. Include the screen opening, product size and the location of any change in drainage.',
        'component',
      ),
      machine(
        'vibratory',
        'cmi-hvc',
        'CMI · HVC',
        'The basket rotates while a separate mechanism provides vibration. Include the numbers on both assemblies and describe whether the change affects transport, drainage or both.',
        'archive',
      ),
    ],
    'scroll-conveyor',
    'drive-inspection',
    'open-decanter',
  ),
  bma: profile(
    'BMA supplies batch and continuous centrifugals for sugar production. On an E-series batch machine, the point in the cycle helps locate a problem. On a continuous K-series unit, changes in feed distribution, screen condition and crystal loss provide a more useful starting point.',
    [
      machine(
        'basket',
        'bma-e-series',
        'E series · K series',
        'State the type of sugar being processed and whether the fault occurs during filling, washing, spinning or discharge. For continuous duty, include basket profile and screen details.',
        'archive',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'machined-shafts',
  ),
  'fives-cail': profile(
    'Fives Cail and Cail & Fletcher nameplates appear on sugar centrifugals. D412 and ZUKA identify batch designs that load, spin and unload in cycles. Fives also supplies continuous machines. The basket arrangement and how sugar leaves the machine help distinguish the two designs.',
    [
      machine(
        'basket',
        'fives-zuka',
        'D412 · ZUKA · Continuous sugar centrifugal',
        'For a batch machine, describe the position of the discharger when the fault occurred. For a continuous unit, include the screen designation and changes in crystal recovery.',
        'archive',
      ),
    ],
    'perforated-basket',
    'roller-bearings',
    'basket-pair',
  ),
  'silver-weibull': profile(
    'Silver Weibull sugar centrifugals include batch and continuous machines. A model such as SW-1320/D identifies a continuous design. The suffix matters when matching a screen or basket. Include the product grade and tell us whether the problem is moisture, crystal loss or mechanical vibration.',
    [
      machine(
        'basket',
        'silver-weibull-batch',
        'SW-1320/D · SW-1520/D · SW batch',
        'A replacement screen can carry a different reference from the basket. Include the original basket number and the diameter, angle and fastening arrangement shown on the available drawing.',
        'archive',
      ),
    ],
    'basket-pair',
    'perforated-basket',
    'roller-bearings',
  ),
  frautech: profile(
    'Frautech centrifugal separators use a vertical disc stack for duties including dairy clarification and cream separation. The same outer housing can conceal different bowl configurations. Identify the duty, the number of liquid outlets and how accumulated solids leave the machine before requesting a service review.',
    [
      machine(
        'disc-stack',
        'frautech-cream-separator',
        'Dairy clarifier · Cream separator',
        'Include the bowl code, feed arrangement and last known discharge pattern. Describe a change in cream concentration separately from a loss of product through the solids outlet.',
        'archive',
      ),
    ],
    'separator-skid',
    'centrifuge-inspection',
    'roller-bearings',
  ),
  cmi: profile(
    'CMI machines dewater coal and other minerals with rotating screens. The EBR and EBW designs use a scroll inside a vertical basket. An HVC unit uses a horizontal vibrating basket. Identify the machine orientation and discharge mechanism before matching a screen or drive assembly.',
    [
      machine(
        'scroll',
        'cmi-ebr-base',
        'EBR 42B · EBW · Vertical screen scroll',
        'Report the screen opening and the size range of the feed. The condition of the scroll flights and screen both influence moisture and fines passing into the liquid.',
        'component',
      ),
      machine(
        'vibratory',
        'cmi-hvc',
        'HVC · Horizontal vibratory centrifuge',
        'Include the exciter designation, basket size and the drive arrangement. Describe changes in the travel of material across the basket as well as any change in vibration.',
        'archive',
      ),
    ],
    'siebtechnik-centrifuge',
    'shop-floor',
    'roller-bearings',
  ),
  'decanter-machine': profile(
    'Decanter Machine equipment includes solid bowl and screen bowl centrifuges for mineral processing. Both settle particles in a rotating bowl. A screen bowl adds a draining section before solids leave the machine. A drawing of the discharge end helps distinguish the two configurations.',
    [
      machine(
        'decanter',
        'dmi-1860',
        'DMI 1860-460-75 · Solid bowl · Screen bowl',
        'For an 1860, include the model suffix, gearbox ratio and discharge arrangement. If your machine has a screen section, describe the main liquid outlet and the screen drain separately.',
        'archive',
      ),
    ],
    'scroll-conveyor',
    'open-decanter',
    'shop-welding',
  ),
  'beckman-coulter': profile(
    'An Avanti J-26 XPI is a floor-standing Beckman Coulter centrifuge. The centrifuge, rotor and removable accessories each carry their own identification. Include those markings with a service inquiry so the team can check the scope for that combination before you arrange shipment.',
    [
      machine(
        'lab',
        'beckman-avanti-j26',
        'Avanti J-26 XPI · Optima · Allegra',
        'A front panel marked Avanti identifies the instrument family. Include the rotor code and any separate bucket numbers. For an Optima request, specify the exact instrument designation from its plate.',
        'archive',
      ),
    ],
    'lab-rotor',
    'lab-tube-rotor',
  ),
  'thermo-fisher-scientific': profile(
    'Thermo Scientific laboratory centrifuges may also carry a Sorvall or Heraeus series name. Those names distinguish several instrument families and rotor systems. A service inquiry should include the main instrument plate, the rotor designation and the exact wording of any message shown on the display.',
    [
      machine(
        'lab',
        'thermo-general-purpose',
        'Thermo Scientific · ST Plus · X Pro · Megafuge',
        'A bucket or carrier may have a separate catalog number. Include it along with the rotor number and indicate whether the concern is with the lid, display, temperature or rotor identification.',
        'archive',
      ),
    ],
    'lab-tube-rotor',
    'eppendorf-5810r',
  ),
  eppendorf: profile(
    'The Eppendorf 5810 R shown here is a refrigerated benchtop centrifuge. The letter after the model number matters for identification. Combining the complete model with the code on the removable rotor helps distinguish the instrument, its cooling system and the accessories mentioned in a service request.',
    [
      machine(
        'lab',
        'eppendorf-5810r',
        '5810 R · 5810 · 5430 · 5910 Ri',
        'Include any separate codes printed on the rotor and carriers. For temperature complaints, copy the display message and state whether the instrument has the R or Ri suffix.',
        'archive',
      ),
    ],
    'lab-rotor',
    'lab-tube-rotor',
  ),
  hettich: profile(
    'Hettich uses names such as ROTOFIX, EBA and UNIVERSAL across its laboratory centrifuges. A series name alone can cover multiple configurations. For a service review, record the full instrument type number and the designation of the rotor and any removable carriers used with it.',
    [
      machine(
        'lab',
        'hettich-rotofix-32a',
        'ROTOFIX 32 A · EBA · UNIVERSAL',
        'The type number on the housing distinguishes instruments with similar control panels. Include the part numbers from any separate buckets or adapters involved in the reported issue.',
        'archive',
      ),
    ],
    'lab-tube-rotor',
    'eppendorf-5810r',
  ),
  sigma: profile(
    'A Sigma laboratory centrifuge has an instrument designation such as 1-14 or 3-30K. The number printed on the rotor identifies a separate component. Include the complete model, serial number and rotor code when requesting a review of a drive, control panel or rotor issue.',
    [
      machine(
        'lab',
        'sigma-1-14',
        'Sigma 1-14 · 2-16 · 3-30K · 8KS',
        'Record the complete suffix and the rotor marking. A request about a removable adapter also needs the adapter number and the carrier it fits.',
        'archive',
      ),
    ],
    'lab-rotor',
    'eppendorf-5810r',
  ),
  hermle: profile(
    'The Hermle Z series includes compact benchtop centrifuges and larger instruments with interchangeable rotors. The letters following the model number help identify the instrument version. Send the full designation and a description of the affected assembly so service availability can be checked for the correct configuration.',
    [
      machine(
        'lab',
        'hermle-z206a',
        'Z 206 A · Z 216 MK · Z 366 · Z 446',
        'Include the letter group after the Z number. Note whether the request concerns the drive, lid mechanism or a specific rotor and its accessories.',
        'archive',
      ),
    ],
    'lab-rotor',
    'eppendorf-5810r',
  ),
  'kubota-laboratory': profile(
    'Kubota laboratory centrifuges include tabletop instruments such as Model 4000. A removable rotor, carrier or adapter may have its own part number. A full view of the control panel and rotor markings helps distinguish these instruments from the industrial sludge dewatering equipment also carrying the Kubota name.',
    [
      machine(
        'lab',
        'kubota-s500-series',
        'Model 4000 · S500 · S500T',
        'Include the full instrument number and the rotor marking as separate entries. Identify whether the instrument is a tabletop machine and whether any accessory carries a second manufacturer name.',
        'archive',
      ),
    ],
    'lab-tube-rotor',
    'eppendorf-5810r',
  ),
  'hitachi-koki': profile(
    'A Hitachi Koki or himac plate can identify a high-speed laboratory centrifuge or an ultracentrifuge. Some newer instruments carry Eppendorf branding. Use the original model and rotor identifiers on your machine when requesting a service review, especially if the equipment has changed hands.',
    [
      machine(
        'lab',
        'himac-ultracentrifuge',
        'himac · CP22N · CP30NX · CP-NX · CS-NX',
        'Include the suffix after the CP or CS designation and the original rotor code. An instrument service record and a rotor record can refer to different serial numbers.',
        'archive',
      ),
    ],
    'lab-rotor',
    'lab-tube-rotor',
  ),
  sorvall: profile(
    'Sorvall instruments appear under several generations of branding, including Kendro and Thermo Scientific. An RC-5C Plus and a LYNX instrument use different identification systems. Keep the original model suffix and provide the rotor designation when asking whether a specific machine can be evaluated.',
    [
      machine(
        'lab',
        'sorvall-lynx',
        'RC-5C Plus · Sorvall LYNX · WX',
        'Photograph the instrument plate separately from any labels on the removable rotor. Include the original catalog number and note whether the issue is specific to one rotor or carrier assembly.',
        'archive',
      ),
    ],
    'lab-rotor',
    'lab-tube-rotor',
  ),
  nuaire: profile(
    'NuAire NUWIND 2.0 laboratory centrifuges include ventilated and refrigerated models. The letter after the model number distinguishes cooling options even when a regional suffix follows it. Include the full code, the installed rotor and a description of the display or cooling issue when asking about service availability.',
    [
      machine(
        'lab',
        'nuaire-nuwind',
        'NUWIND 2.0 · NU-C200V · NU-C200R',
        'The V identifies the ventilated model and the R identifies the refrigerated model. A rotor or bucket request also needs the number stamped on that accessory.',
        'archive',
      ),
    ],
    'lab-rotor',
    'lab-tube-rotor',
  ),
  'drucker-diagnostics': profile(
    'A Drucker Diagnostics HORIZON centrifuge can be identified by the model on the instrument label and the layout of the rotor and carriers. Include both with an inquiry. Photographs of the front panel and empty carrier assembly help the team review the equipment without any patient information.',
    [
      machine(
        'lab',
        'drucker-horizon-6-flex',
        'HORIZON series · Clinical centrifuge',
        'State which control panel version is fitted and how many carrier positions the rotor has. Copy the instrument code exactly, including any letters following the model number.',
        'archive',
      ),
    ],
    'lab-rotor',
    'eppendorf-5810r',
  ),
  labstac: profile(
    'The Labstac tabletop centrifuge shown here is a CEN16-15. For this model or a CEN14-19, start with the catalog code on the instrument. The complete code narrows the instrument type, while the rotor label identifies the fitted assembly. For a service review, include a photograph of the model plate and specify which part of the instrument needs attention.',
    [
      machine(
        'lab',
        'labstac-cen16-15',
        'CEN16-15 · CEN14-19 · Tabletop centrifuge',
        'Keep the digits after the hyphen in the model field. If the problem concerns rotor recognition, include the code on the rotor and any message already recorded on the display.',
        'archive',
      ),
    ],
    'lab-tube-rotor',
    'eppendorf-5810r',
  ),
  'globe-scientific': profile(
    'Globe Scientific offers compact centrifuges under the GCM name. A mini centrifuge and a larger laboratory unit can have similar accessories but different drives and controls. Include the model on the base label, the rotor style and the power supply designation when requesting an equipment review.',
    [
      machine(
        'lab',
        'globe-gcm-mini',
        'GCM series · Mini centrifuge',
        'For an accessory request, identify the fitted rotor and any separate insert. A model label from the power adapter alone may omit the instrument catalog number.',
        'archive',
      ),
    ],
    'lab-rotor',
    'eppendorf-5810r',
  ),
  ohaus: profile(
    'OHAUS Frontier centrifuges include compact units and larger benchtop models with a range of interchangeable rotors. The model on the instrument and the identifier on the rotor establish which combination you have. Include the complete product number and a description of the symptom in your inquiry.',
    [
      machine(
        'lab',
        'ohaus-frontier-5306',
        'Frontier 5000 · Frontier 5306',
        'State whether the unit is a mini or full-size bench instrument. Include the product number from the base label and identify any adapter or accessory involved in the request.',
        'archive',
      ),
    ],
    'lab-tube-rotor',
    'eppendorf-5810r',
  ),
  'centurion-scientific': profile(
    'Centurion Scientific supplies laboratory centrifuges with different rotor and carrier configurations. A product line such as Pro PRP helps identify the intended instrument family. Send the exact model, the serial number and the rotor identification so the team can confirm whether service is available.',
    [
      machine(
        'lab',
        'centurion-pro-prp',
        'Pro PRP · Laboratory centrifuge',
        'Identify the carrier style and instrument model separately. If the request is for a component, include the catalog reference printed on that component and any available maintenance record.',
        'archive',
      ),
    ],
    'lab-tube-rotor',
    'eppendorf-5810r',
  ),
}

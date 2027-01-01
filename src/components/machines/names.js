const drawings = {
  upRight: 'M5 19 19 5M5 5h14v14',
  right: 'M3 12h18m-8-8 8 8-8 8',
  left: 'M21 12H3m8 8-8-8 8-8',
  up: 'M12 21V3M4 11l8-8 8 8',
  down: 'M12 3v18m-8-8 8 8 8-8',
  close: 'M5 5l14 14M5 19 19 5',
  plus: 'M4 12h16M12 4v16',
  phone:
    'M8.65 3.3 10 7.54c.18.73-.06 1.42-.62 1.96l-1.2 1.14a15.35 15.35 0 0 0 5.31 5.15l1.09-1.17c.5-.52 1.35-.85 2.04-.61l4.02 1.27c.82.24 1.3.82 1.29 1.81l-.07 2.86c-.06 1.3-1.16 2.19-2.46 2.03C10.9 20.9 3.1 13.1 2.03 4.42A2.13 2.13 0 0 1 4.12 2h2.71c.98 0 1.56.5 1.82 1.3Z',
  pin: 'M19.5 10c0 6-7.5 12-7.5 12S4.5 16 4.5 10a7.5 7.5 0 1 1 15 0ZM15 10a3 3 0 1 1-6 0a3 3 0 0 1 6 0Z',
  menu: 'M2 6h20M2 12h20M2 18h20',
  mail: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 6l10 7 10-7',
  check: 'M3 12l6 6L21 6',
  search: 'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0ZM15 15l6 6',
  waves:
    'M2 6q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 18q2.5-3 5 0t5 0 5 0 5 0',
  drop: 'M12 2Q5 10 5 15a7 7 0 1 0 14 0Q19 10 12 2ZM8 15a4 4 0 0 0 3 3.8',
  leaf: 'M3 21 16 8M7 17C1 12 5 4 12 4c4 0 7-.8 9-2 1 16-9 21-14 15Z',
  flask:
    'M8 2h8M10 2v8L3.5 19a1.8 1.8 0 0 0 1.5 2h14a1.8 1.8 0 0 0 1.5-2L14 10V2M7 14h10',
  quote: 'M5 2h10l4 4v16H5ZM14 2v5h5M8 11h8m-8 4h8m-8 4h4',
  truck:
    'M2 4h12v13H8m-4 0H2ZM14 8h4l4 5v4h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  balance: 'M4 5v14M20 5v14M1 8h22M7 8v6h10V8M12 14v5M9 19h6',
  test: 'M3 3h18v15H3ZM6 11h3l2-5 3 9 2-4h2M9 21h6',
  mountain: 'M2 20 10 5l5 9 3-5 5 11ZM7 11l3 1 2-2',
}
const lines = {
  award:
    '<circle cx="24" cy="18" r="15"/><circle cx="24" cy="18" r="10"/><path d="M13 29 9 43l7-2 4 5 3-13m12-4 4 14-7-2-4 5-3-13M20 18l3 3 5-6"/>',
  gear: '<path d="M20 3h8l1.5 5 3.4 1.4 4.6-2.3 5.5 5.5-2.5 4.5 1.5 3.4 4 1v7l-4.5 1-1.5 3.4 2.2 4.3-5.5 5.5-4.5-2.5-3.4 1.3-1.1 4.5h-7.5l-1.1-4.5-3.4-1.3-4.5 2.5-5.5-5.5L8 33l-1.5-3.5-4.5-1v-7l4.5-1L8 17 5.5 12.5 11 7l4.5 2.5L19 8Z"/><circle cx="24" cy="24.5" r="9"/>',
  factory:
    '<path d="M3 44V21l14-8v9l14-9v9h13v22ZM35 22l1-18h5l1 18M10 29h4v5h-4Zm10 0h4v5h-4Zm10 0h4v5h-4Z"/>',
  clock: '<path d="M4 20a20 20 0 1 1 3 15M3 11l1 10 10-1M24 12v13l8 5M2 26h9M4 31h9"/>',
}
function symbol(name) {
  const extra = name === 'scroll'
  const view = extra ? '20 30' : lines[name] ? '48 48' : '24 24'
  const shape = extra
    ? '<rect x="2" y="1" width="16" height="28" rx="8" stroke-width="1.3"/><path d="M10 7v5" stroke="var(--blue)" stroke-width="2.2"/>'
    : lines[name] || '<path d="' + drawings[name] + '"/>'
  return (
    '<svg aria-hidden="true" viewBox="0 0 ' +
    view +
    '" fill="none" stroke="currentColor" stroke-width="' +
    (lines[name] ? 2.25 : name === 'plus' ? 2.6 : 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round">' +
    shape +
    '</svg>'
  )
}
const machines = [
  [
    'rotor',
    'Decanter centrifuge',
    [
      [
        19,
        71,
        'Drive sheave',
        'This grooved pulley transfers power from the main motor to the bowl.',
      ],
      [
        46,
        44,
        'Conical bowl',
        'The taper lets liquid drain as solids move toward the discharge end.',
      ],
      [
        75,
        27,
        'Scroll conveyor',
        'Helical flights carry separated solids toward the discharge end.',
      ],
    ],
  ],
  [
    'disc',
    'Disc stack separator',
    [
      [30, 44, 'Bowl hood', 'The hood closes the rotating bowl around the disc stack.'],
      [
        52,
        57,
        'Disc stack',
        'Thin conical discs shorten the distance particles travel during separation.',
      ],
      [
        71,
        33,
        'Central feed tube',
        'The feed enters along the center of the rotating assembly.',
      ],
    ],
  ],
  [
    'gear',
    'Planetary gearbox',
    [
      [
        32,
        56,
        'Splined output',
        'The splines inside this opening engage the mating shaft.',
      ],
      [52, 26, 'Front cover', 'The bolted ring retains the front bearing and seal.'],
      [
        64,
        69,
        'Housing',
        'The cylindrical casing encloses the sun gear, three planet gears and the internally toothed ring.',
      ],
    ],
  ],
  [
    'three',
    'Three-phase decanter',
    [
      [
        23,
        54,
        'Liquid outlets',
        'A weir and a separate impeller let the two liquids leave independently.',
      ],
      [
        46,
        44,
        'Separation zone',
        'The denser liquid sits outside the lighter one. Solids settle at the wall.',
      ],
      [
        71,
        26,
        'Conical beach',
        'The scroll carries the solids up the taper to their own discharge ports.',
      ],
    ],
  ],
  [
    'peeler',
    'Horizontal peeler',
    [
      [
        25,
        41,
        'Access door',
        'The hinged door carries the viewing ports and service connections.',
      ],
      [37, 24, 'Feed line', 'The feed enters the perforated basket through this pipe.'],
      [
        67,
        42,
        'Filter basket',
        'The basket holds the filter cloth that retains solids as liquid drains.',
      ],
    ],
  ],
  [
    'pusher',
    'Pusher centrifuge',
    [
      [
        23,
        54,
        'Feed pipe',
        'Slurry enters along the centerline and spreads across the rotating screen.',
      ],
      [51, 43, 'Basket screen', 'Liquid drains out through the slots in the screen.'],
      [
        78,
        27,
        'Hollow spindle',
        'The push rod passes through the spindle to drive the plate.',
      ],
    ],
  ],
  [
    'basket',
    'Horizontal basket',
    [
      [
        24,
        55,
        'Feed pipe',
        'The slotted inlet spreads slurry along the spinning basket.',
      ],
      [44, 39, 'Filter cloth', 'A woven liner traps solids as liquid moves outward.'],
      [
        71,
        36,
        'Perforated basket',
        'Liquid drains through rows of holes in the reinforced shell.',
      ],
    ],
  ],
  [
    'vertical-basket',
    'Vertical basket',
    [
      [
        52,
        20,
        'Drive motor',
        'The top-mounted motor drives the basket through the spindle.',
      ],
      [
        35,
        36,
        'Feed connection',
        'A stationary inlet carries the feed through the cover.',
      ],
      [
        67,
        58,
        'Casing',
        'The stationary casing catches liquid that passes through the rotating basket.',
      ],
    ],
  ],
]
const slideNames = [
  'home',
  'disc-stack',
  'gearbox',
  'three-phase',
  'peeler',
  'pusher',
  'basket',
  'vertical-basket',
]
const typeSymbols = [
  'M2 11h5l6-4h16v12H13l-6-4H2zM7 11v4m6-8v12M18 7l5 12M24 7l5 12M29 10h5v6h-5',
  'M16 2h4v3l10 7v5l-9 5h-6l-9-5v-5l10-7zM6 12h24M6 15h24M11 18h14M11 12l7-5 7 5M16 22v2m4-2v2',
  'M9 3h18v20H9zM12 6h12v14H12z',
  'M2 11h6V6h15l7 5h4v4h-4l-7 5H8v-5H2zM12 9h11m-11 4h14m-14 4h11M8 6v14',
  'M3 4h22v17H3zM7 4v17m14-17v17m4-12h4v8h-4m4-6h5v4h-5M10 9h8m-8 4h8m-8 4h8',
  'M3 5h16v16H3zM3 9h16M3 13h26m-26 4h16M8 5v16M14 5v16m5-13h6v10h-6m6-11h7v12h-7z',
  'M4 4h21v18H4zM8 4v18m13-18v18m4-13h4v8h-4m4-6h5v4h-5M11 9h2m3 0h2m-7 4h2m3 0h2m-7 4h2m3 0h2',
  'M15 2h6v5h-6zM17 7v3m2-3v3M7 10h22v11H7zM5 10h26M9 21v4m18-4v4M13 13v5m5-5v5m5-5v5',
]
export { symbol, machines, slideNames, typeSymbols }

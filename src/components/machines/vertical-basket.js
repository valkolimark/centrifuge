// Representative top-drive basket. Local X runs from the motor to the base.
// Each station stores the assembled center, exploded center and labelled group.
export const verticalBasket = {
  title: 'Inside a vertical basket',
  eyebrow: 'Batch filtration',
  detail: 'Vertical basket',
  initial: 5,
  build: buildVerticalBasket,
  buildFrame: verticalFrame,
  motionFrame: driveFrame,
  motionLabel: 'Basket drive',
  motionTitle: 'Vertical basket drive',
  motionText:
    'The spindle turns the perforated basket and its filter cloth. The housing, feed pipe and support frame stay fixed. The front of the housing is cut away here to show the moving assembly.',
  motionParts: ['Spindle', 'Filter cloth', 'Perforated basket', 'Stationary casing'],
  markers: [
    [0, -2.06, 0.25, 0.37],
    [2, -0.63, -0.96, 0.7],
    [6, 0.47, 0.81, 1.36],
  ],
  anchors: [
    [0, 0.36, 0.19],
    [0, -0.31, 0.24],
    [0.12, 0.93, 0.67],
    [0, -0.12, 0.06],
    [0, 0.94, 0.34],
    [0, -1, 0.62],
    [0, 1.29, 0.84],
    [-0.33, -1.34, 0.95],
  ],
  stations: [
    [-2.18, -10, 0],
    [-1.075, -7.95, 1],
    [-0.76, -6.03, 2],
    [-0.18, -3.32, 3],
    [0.36, -0.43, 4],
    [0.41, 2.14, 5],
    [0.46, 5.14, 6],
    [1.98, 8.46, 7],
  ],
  spans: [
    [2.15, 2.25],
    [1.87, 2.15],
    [4.25, 3.95],
    [1.4, 3.62],
    [3, 3.06],
    [3.8, 3.7],
    [4.8, 5.1],
    [5.38, 5.28],
  ],
  parts: [
    [
      'Motor',
      0,
      'The top-mounted motor drives the spindle through a coupling. Cooling fins surround its housing.',
      ['Fan cover', 'Cooling fins', 'Terminal box', 'Mounting flange'],
    ],
    [
      'Bearing head',
      1,
      'The bearing housing supports the spindle above the cover and holds the rotating shaft in alignment.',
      ['Bearing housing', 'Bearings', 'Coupling guard'],
    ],
    [
      'Cover',
      2,
      'The stationary cover carries the feed connection and sight glass above the filter basket.',
      ['Feed inlet', 'Sight glass', 'Lid fasteners'],
    ],
    [
      'Spindle',
      3,
      'The spindle transfers torque from the drive to the basket hub.',
      ['Coupling', 'Spindle', 'Retaining nut'],
    ],
    [
      'Filter cloth',
      4,
      'The cloth holds solids against the basket wall as liquid passes through to the perforations.',
      ['Filter medium', 'Retaining bands'],
    ],
    [
      'Basket',
      5,
      'The perforated basket supports the filter cloth. Reinforcing hoops strengthen the drum, and openings in the bottom allow solids to discharge.',
      ['Upper rim', 'Perforated shell', 'Reinforcing hoops', 'Hub'],
    ],
    [
      'Casing',
      6,
      'The stationary outer shell collects liquid leaving the basket and directs it to the filtrate outlet.',
      ['Curb', 'Filtrate collector', 'Outlet'],
    ],
    [
      'Base',
      7,
      'The support frame carries the casing and leaves space beneath the basket for discharge.',
      ['Mounting ring', 'Support legs', 'Foot plates'],
    ],
  ],
}
function buildVerticalBasket({
  station,
  tube,
  revolve,
  block,
  radial,
  bolts,
  bearing,
  T,
  steel,
  mirror,
  titanium,
  black,
  graphite,
  blue,
}) {
  const paint = 12,
    enamel = 15
  station(0)
  // Fan end bell, finned stator, terminal box and bolted flange.
  tube(-2.83, -2.57, 0, 0.435, paint, 0.046)
  tube(-2.845, -2.83, 0, 0.312, black, 0.006)
  radial(12, (a) => block(-2.859, -2.844, -0.012, 0.012, 0.05, 0.31, titanium, a))
  tube(-2.58, -1.69, 0, 0.372, paint)
  radial(36, (a) => block(-2.56, -1.735, -0.014, 0.014, 0.35, 0.444, enamel, a))
  block(-2.37, -1.99, 0.325, 0.582, -0.18, 0.18, paint)
  block(-2.39, -1.97, 0.57, 0.61, -0.2, 0.2, enamel)
  tube(-1.735, -1.59, 0, 0.405, paint)
  tube(-1.65, -1.55, 0, 0.5, enamel)
  bolts(-1.65, 0.456, 0.034, 10)
  tube(-1.55, -1.44, 0, 0.137, mirror)
  station(1)
  tube(-1.55, -1.48, 0.23, 0.5, steel)
  radial(6, (a) => block(-1.48, -1.22, -0.047, 0.047, 0.288, 0.412, paint, a))
  tube(-1.22, -0.68, 0.229, 0.391, paint)
  tube(-1.25, -1.16, 0.214, 0.447, enamel)
  tube(-0.753, -0.64, 0.214, 0.545, paint)
  bearing(-1.209, 0.135, 0.225, 0.157)
  bearing(-0.827, 0.135, 0.225, 0.157)
  bolts(-0.755, 0.49, 0.034, 12)
  station(2)
  tube(-0.644, -0.522, 0.215, 1.71, steel, 0.021)
  tube(-0.659, -0.63, 1.44, 1.61, mirror)
  bolts(-0.651, 1.53, 0.038, 24)
  radial(8, (a) => block(-0.701, -0.644, -0.028, 0.028, 0.49, 1.43, graphite, a), T / 16)
  // Offset feed and inspection ports.
  for (const [y, z, r, h] of [
    [-0.96, 0.53, 0.118, -1.21],
    [0.895, 0.589, 0.27, -0.829],
    [-0.66, -0.83, 0.079, -0.89],
  ]) {
    const p = { y, z, n: 48 }
    tube(h, -0.51, r * 0.76, r, mirror, 0.009, p)
    tube(-0.717, -0.646, r, r + 0.069, titanium, 0.009, p)
    tube(h - 0.036, h + 0.034, r * 0.77, r + 0.066, steel, 0.006, p)
    tube(h - 0.01, h, 0, r * 0.78, r > 0.2 ? blue : black, 0.003, p)
    radial(8, (_, u, v) =>
      tube(h - 0.05, h - 0.035, 0, 0.019, graphite, 0.002, {
        n: 6,
        y: y + u * (r + 0.024),
        z: z + v * (r + 0.024),
      }),
    )
  }
  station(3)
  tube(-1.439, 1.17, 0, 0.128, mirror, 0.015)
  tube(-1.442, -1.27, 0, 0.231, graphite)
  tube(-1.395, -1.34, 0, 0.239, blue)
  tube(0.78, 0.96, 0, 0.192, steel)
  tube(1.121, 1.238, 0, 0.206, graphite, 0.014, { n: 6, faceted: true })
  station(4)
  tube(-0.286, 1, 0.998, 1.069, 13)
  for (const a of [-0.292, 0.94]) tube(a, a + 0.062, 0.98, 1.094, blue)
  station(5)
  revolve(
    [
      [-0.337, 1.169],
      [1.066, 1.169],
    ],
    10,
    { n: 156 },
  )
  tube(-0.419, -0.28, 0.918, 1.246, mirror, 0.023)
  bolts(-0.42, 1.091, 0.036, 20)
  for (const x of [0.056, 0.609]) tube(x, x + 0.075, 1.148, 1.224, steel)
  tube(0.99, 1.143, 0.975, 1.238, steel)
  tube(0.879, 1.12, 0.132, 0.311, titanium)
  radial(6, (a) => block(0.964, 1.109, -0.082, 0.082, 0.24, 1.026, steel, a))
  station(6)
  // Stationary curb, flanges and annular liquid collection channel.
  tube(-0.512, 1.434, 1.48, 1.605, paint, 0.018)
  tube(-0.522, -0.426, 1.457, 1.702, enamel)
  tube(-0.424, -0.397, 1.59, 1.68, black)
  tube(1.31, 1.469, 0.982, 1.681, paint, 0.022)
  tube(1.262, 1.318, 1.592, 1.646, mirror)
  tube(1.192, 1.389, 0.989, 1.057, steel)
  radial(
    12,
    (a, u, v) => {
      block(-0.442, -0.276, -0.046, 0.046, 1.594, 1.664, graphite, a)
      tube(-0.458, -0.235, 0, 0.027, mirror, 0.005, { y: 1.637 * u, z: 1.637 * v, n: 12 })
    },
    T / 24,
  )
  const outlet = { y: -1.32, z: 0.04 }
  tube(1.396, 1.847, 0.129, 0.17, mirror, 0.01, outlet)
  tube(1.78, 1.871, 0.129, 0.245, steel, 0.01, outlet)
  station(7)
  tube(1.472, 1.604, 1.062, 1.703, graphite)
  radial(
    3,
    (a, u, v) => {
      const leg = { y: 1.803 * u, z: 1.803 * v, n: 40 }
      block(1.475, 1.608, -0.214, 0.214, 1.5, 1.92, paint, a)
      tube(0.83, 1.536, 0, 0.203, paint, 0.02, leg)
      tube(0.843, 0.912, 0, 0.22, mirror, 0.014, leg)
      tube(0.78, 0.844, 0, 0.185, black, 0.014, leg)
      tube(1.594, 2.342, 0, 0.166, paint, 0.015, leg)
      tube(2.25, 2.392, 0, 0.201, black, 0.015, leg)
      block(2.383, 2.472, -0.341, 0.341, 1.476, 2.139, paint, a)
      for (const side of [-1, 1])
        tube(2.328, 2.387, 0, 0.05, steel, 0.004, {
          n: 6,
          y: leg.y + side * 0.262 * v,
          z: leg.z - side * 0.262 * u,
        })
    },
    T / 6,
  )
}

function ease(a, b, t) {
  const f = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return f * f * (3 - 2 * f)
}
function verticalFrame(w, h, p, phone, top, r, selected) {
  const center = ease(0.108, 0.43, p),
    spread = ease(0.326, 0.796, p)
  const start = phone ? r * 0.109 : Math.min(w * 0.096, h * 0.129)
  const end = phone
    ? Math.min(w * 0.063, (h * 0.6) / 21.3)
    : Math.min((w * 0.89) / 21.6, h * 0.078)
  const pitch = 0.257 + 0.158 * Math.sin(center * Math.PI) - spread * 0.05
  const roll = phone ? -Math.PI / 2 : (-Math.PI / 2) * (1 - ease(0.245, 0.562, p))
  const angle = ease(0, 0.79, p) * Math.PI * 2
  const parts = new Float32Array(32)
  verticalBasket.stations.forEach(([home, open, group], i) => {
    parts.set(
      [
        (open - home) * spread,
        Math.sin(angle),
        Math.cos(angle),
        p > 0.74 ? (selected === group ? 1 : -1) : 0,
      ],
      4 * i,
    )
  })
  const x0 = w * (phone ? 0.5 : 0.71),
    y0 = phone ? top + r * 0.338 : h * 0.466
  return {
    w,
    h,
    x: x0 + (w * (phone ? 0.5 : 0.521) - x0) * center,
    y: y0 + (h * (phone ? 0.473 : 0.48) - y0) * center,
    d: 20 + 60 * center,
    scale: 1 / ((1 - spread) / start + spread / end),
    view: [Math.sin(pitch), Math.cos(pitch), Math.sin(roll), Math.cos(roll)],
    parts,
  }
}
function driveFrame(w, h, t) {
  const frame = verticalFrame(w, h, 0, false, 0, w, 5)
  frame.x = w / 2
  frame.y = h * 0.523
  frame.scale = Math.min(w / 5.2, h / 6.4)
  // A section through just the front of the casing exposes the moving basket.
  frame.mode = 5
  for (const i of [3, 4, 5]) {
    frame.parts[i * 4 + 1] = Math.sin(t * 4 * Math.PI)
    frame.parts[i * 4 + 2] = Math.cos(t * 4 * Math.PI)
  }
  return frame
}

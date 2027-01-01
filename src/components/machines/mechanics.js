import { verticalBasket } from './vertical-basket.js'
// Axial stations are in local model units. The camera and every part share this coordinate system.
const rotorStations = [
  [-2.25, -10.38, 0],
  [-3.38, -7.86, 1],
  [-2.955, -7.05, 2],
  [-2.6, -6.22, 3],
  [-2.26, -5.43, 2],
  [-1.62, -4.05, 4],
  [0, -0.37, 5],
  [0.64, 4.06, 6],
  [2.26, 6.17, 2],
  [2.37, 6.98, 7],
  [2.75, 7.88, 2],
  [3.04, 8.59, 8],
  [2.7, 9.73, 8],
  [3.77, 11.42, 8],
  [3.77, 11.42, 8],
]
const rotorParts = [
  [
    'Feed tube',
    0,
    'A stationary tube carries the incoming mixture into the rotating conveyor.',
    ['Feed tube'],
  ],
  [
    'Drive sheave',
    1,
    'The belt from the main motor turns this grooved pulley to drive the bowl.',
    ['Drive sheave'],
  ],
  [
    'Bearings & seals',
    2,
    'Main bearings support the rotor. Inner bearings let the scroll turn independently, while seals keep material out.',
    [
      'Solids-end main bearing',
      'Liquid-end main bearing',
      'Solids-end conveyor bearing',
      'Liquid-end conveyor bearing',
      'Solids-end seal',
      'Liquid-end seal',
    ],
  ],
  [
    'Solids hub',
    3,
    'This hub closes the smaller end of the bowl and supports the rotating assembly.',
    ['Solids-end hub', 'Hub fasteners'],
  ],
  [
    'Conical beach',
    5,
    'The conveyor moves settled material up this taper so liquid can drain away before discharge.',
    ['Conical bowl section', 'Discharge bushings'],
  ],
  [
    'Scroll conveyor',
    6,
    'The scroll turns at a different speed from the bowl. Its spiral flights move settled solids toward the narrow end.',
    ['Conveyor body', 'Helical flights', 'Wear tiles', 'Feed port liners'],
  ],
  [
    'Bowl',
    7,
    'The cylindrical section spins the feed so denser solids collect along the wall.',
    ['Cylindrical shell', 'Flange bolts'],
  ],
  [
    'Liquid hub',
    9,
    'Liquid leaves through ports in the wide end. Adjustable plates control the liquid level inside the bowl.',
    ['Liquid-end hub', 'Weir plates', 'Weir screws', 'Hub bolts'],
  ],
  [
    'Gearbox',
    13,
    'The planetary drive controls the speed difference between the bowl and scroll through a splined shaft.',
    ['Adapter flange', 'Mounting bolts', 'Planetary gearbox', 'Spline shaft'],
  ],
]
const clamp = (v) => Math.min(1, Math.max(0, v))
const mix = (a, b, v) => a + (b - a) * v
function ease(a, b, t) {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
function makeMachine(model) {
  // Coordinates: X is the spin axis, radius is measured in the YZ plane.
  const PI = Math.PI,
    T = 2 * PI,
    S = Math.sin,
    C = Math.cos
  const steel = 0,
    mirror = 1,
    titanium = 2,
    black = 3,
    blue = 4,
    shadow = 5,
    graphite = 6
  let part = 0
  const verts = [],
    indices = []
  function point(x, y, z, a, b, c, mat, ao = 1) {
    const k = verts.length / 9
    verts.push(x, y, z, a, b, c, mat, ao, part)
    return k
  }
  function quad(a, b, c, d) {
    indices.push(a, b, c, a, c, d)
  }
  function face(p, q, r, s, mat, ao) {
    const a = q.map((v, i) => v - p[i]),
      b = s.map((v, i) => v - p[i])
    const n = [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
      ],
      l = Math.hypot(...n) || 1
    const normal = n.map((v) => v / l)
    const v = (i) => point(...i, ...normal, mat, ao)
    quad(v(p), v(q), v(r), v(s))
  }
  // Sweep a profile around X. Open sectors have two solid section faces.
  function revolve(profile, mat = steel, opt = {}) {
    const { from = 0, to = T, y = 0, z = 0, n = 96, faceted = false, shade = 1 } = opt
    for (let k = 1; k < profile.length; k++) {
      const [ax, ar, am, ao] = profile[k - 1],
        [bx, br, , bo] = profile[k],
        dx = bx - ax,
        dr = br - ar
      const len = Math.hypot(dx, dr)
      if (!len) continue
      const nx = -dr / len,
        nr = dx / len,
        m = am ?? mat
      let last
      function pair(t, mid) {
        const u = S(t),
          v = C(t),
          ny = nr * S(mid),
          nz = nr * C(mid)
        const i = point(ax, y + u * ar, z + v * ar, nx, ny, nz, m, (ao ?? 1) * shade)
        point(bx, y + u * br, z + v * br, nx, ny, nz, m, (bo ?? 1) * shade)
        return i
      }
      for (let j = 0; j <= n; j++) {
        const t = mix(from, to, j / n)
        if (faceted && j > 0)
          last = pair(mix(from, to, (j - 1) / n), t - ((to - from) / n) * 0.5)
        const i = pair(t, faceted ? t - ((to - from) / n) * 0.5 : t)
        if (j > 0) quad(last, i, i + 1, last + 1)
        last = i
      }
    }
  }
  function tube(l, r, ri, ro, m = steel, b = 0.012, opt = {}) {
    const bevel = Math.min(b, (r - l) * 0.44, (ro - ri) * 0.42)
    revolve(
      [
        [l, ro - bevel, mirror],
        [l + bevel, ro, m],
        [r - bevel, ro, mirror],
        [r, ro - bevel, m],
        [r, ri + bevel, mirror],
        [r - bevel, ri, shadow, 0.64],
        [l + bevel, ri, mirror, 0.56],
        [l, ri + bevel, m],
        [l, ro - bevel],
      ],
      m,
      opt,
    )
  }
  function radial(count, fn, offset = 0) {
    for (let j = 0; j < count; j++) {
      const a = (j * T) / count + offset
      fn(a, S(a), C(a), j)
    }
  }
  function bolts(x, r, size, count, dir = -1, offset = 0) {
    radial(
      count,
      (a, u, v) => {
        const y = u * r,
          z = v * r,
          opts = { n: 12, y, z }
        const p = x + dir * 0.005,
          q = x + dir * size * 0.48
        tube(Math.min(p, q), Math.max(p, q), size * 0.41, size, black, size * 0.13, opts)
        tube(Math.min(p, q), Math.max(p, q), 0, size * 0.52, shadow, 0, {
          ...opts,
          n: 6,
          faceted: true,
          from: a,
          to: a + T,
          shade: 0.29,
        })
        tube(x - 0.004, x + 0.004, 0, size * 1.21, titanium, 0.002, opts)
      },
      offset,
    )
  }
  function sector(l, r, a, b, start, stop, m, n) {
    const o = { from: start, to: stop, n: n || 74 }
    tube(l, r, a, b, m, Math.min(0.018, (b - a) * 0.2), o)
    for (const t of [start, stop]) {
      const pt = (x, r0) => [x, S(t) * r0, C(t) * r0]
      face(pt(l, a), pt(l, b), pt(r, b), pt(r, a), mirror, 0.88)
    }
  }
  function ringOfBalls(x, r, size) {
    radial(14, (a, u, v) => {
      const prof = []
      for (let k = 0; k <= 8; k++) {
        const t = (k * PI) / 8
        prof.push([x - C(t) * size, S(t) * size])
      }
      revolve(prof, mirror, { y: u * r, z: v * r, n: 12 })
    })
  }
  function bearing(l, ri, ro, w) {
    const k = (ro - ri) * 0.26
    tube(l, l + w, ri, ri + k, mirror)
    tube(l, l + w, ro - k, ro, steel)
    tube(l + 0.09 * w, l + 0.91 * w, ri + k, ro - k, black)
    for (const side of [l + 0.09 * w, l + w - 0.09 * w])
      ringOfBalls(side, (ro + ri) / 2, (ro - ri) * 0.225)
    tube(l + 0.44 * w, l + 0.52 * w, ro, ro + 0.005, titanium, 0.002)
  }
  const result = () => ({
    vertices: new Float32Array(verts),
    indices: new Uint32Array(indices),
  })
  function block(x1, x2, y1, y2, z1, z2, m, angle = 0) {
    const pt = (x, y, z) => [x, C(angle) * y + S(angle) * z, C(angle) * z - S(angle) * y]
    const ring = (x) => [pt(x, y1, z1), pt(x, y1, z2), pt(x, y2, z2), pt(x, y2, z1)]
    const a = ring(x1),
      b = ring(x2)
    face(...a, m, 0.94)
    face(...b, m, 1)
    for (let j = 0; j < 4; j++)
      face(a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j], m, j === 1 ? 0.91 : 1)
  }
  if (model.build) {
    model.build({
      station: (i) => {
        part = i
      },
      point,
      quad,
      face,
      revolve,
      tube,
      radial,
      bolts,
      sector,
      bearing,
      block,
      PI,
      T,
      S,
      C,
      steel,
      mirror,
      titanium,
      black,
      blue,
      shadow,
      graphite,
      enamel: 7,
      bronze: 8,
      lacquer: 9,
    })
    return result()
  }
  // Feed pipe, drive pulley and paired bearing races.
  part = 0
  tube(-3.99, -0.51, 0.105, 0.15, steel, 0.009)
  tube(-4.03, -3.94, 0.105, 0.2, mirror, 0.012)
  tube(-3.93, -3.92, 0.145, 0.16, black)
  part = 1
  tube(-3.67, -3.13, 0.16, 0.309, mirror)
  tube(-3.59, -3.165, 0.305, 0.396, steel)
  tube(-3.64, -3.6, 0.22, 0.36, titanium)
  tube(-3.58, -3.16, 0.36, 0.416, black)
  for (let j = 0; j < 6; j++) {
    const x = -3.585 + j * 0.081
    revolve(
      [
        [x - 0.031, 0.4, titanium, 0.45],
        [x - 0.011, 0.49, mirror],
        [x + 0.011, 0.49, steel],
        [x + 0.033, 0.4, titanium, 0.43],
      ],
      mirror,
    )
  }
  tube(-3.627, -3.592, 0.309, 0.485, steel)
  tube(-3.14, -3.1, 0.25, 0.43, titanium)
  bolts(-3.633, 0.327, 0.029, 8)
  part = 2
  bearing(-3.085, 0.231, 0.479, 0.28)
  part = 3
  tube(-3.155, -2.41, 0.151, 0.23, mirror)
  tube(-2.8, -2.692, 0.22, 0.44, steel)
  tube(-2.707, -2.536, 0.2, 0.66, titanium)
  tube(-2.585, -2.398, 0.19, 0.891, steel, 0.029)
  tube(-2.59, -2.556, 0.28, 0.33, blue)
  tube(-2.478, -2.433, 0.885, 0.9, blue, 0.005)
  bolts(-2.588, 0.779, 0.062, 12)
  part = 4
  bearing(-2.39, 0.205, 0.395, 0.173)
  tube(-2.203, -2.148, 0.2, 0.418, blue)
  tube(-2.16, -2.112, 0.205, 0.381, black)
  // Solids end with wear bushings and a conical steel shell.
  part = 5
  revolve([
    [-2.405, 0.865, mirror],
    [-2.38, 0.892],
    [-2.32, 0.892],
    [-2.297, 0.87],
    [-2.05, 0.87],
    [-0.98, 1.204],
    [-0.86, 1.205],
    [-0.86, 1.103, titanium, 0.5],
    [-2.1, 0.757, shadow, 0.6],
    [-2.405, 0.757],
    [-2.405, 0.865],
  ])
  radial(10, (a, u, v) => {
    for (const [rad, base, m] of [
      [0.13, 0.866, titanium],
      [0.101, 0.885, black],
      [0.074, 0.891, shadow],
    ]) {
      const p = (t, h) => [
        -2.174 + C(t) * rad,
        u * base + v * S(t) * rad + h * u,
        v * base - u * S(t) * rad + h * v,
      ]
      for (let i = 0; i < 16; i++) {
        const t = (i * T) / 16,
          t2 = ((i + 1) * T) / 16
        face(p(t, 0), p(t2, 0), p(t2, 0.02), p(t, 0.02), mirror, 0.59)
        face(
          p(t, 0.02),
          p(t2, 0.02),
          [-2.174, u * (base + 0.02), v * (base + 0.02)],
          [-2.174, u * (base + 0.02), v * (base + 0.02)],
          m,
          m === shadow ? 0.15 : 0.72,
        )
      }
    }
  })
  tube(-1.065, -1.043, 1.157, 1.202, titanium, 0.005)
  tube(-1.037, -0.942, 1.155, 1.218, blue, 0.01)
  tube(-0.94, -0.844, 1.12, 1.262, mirror, 0.018)
  bolts(-0.945, 1.222, 0.036, 24)
  // A continuous tapered helical flight with a polished lip and wear tiles.
  part = 6
  tube(-2.44, 2.39, 0.16, 0.205, mirror)
  tube(-2.085, 2.007, 0.17, 0.397, steel)
  tube(-2.073, -1.9, 0.27, 0.461, titanium)
  tube(1.83, 2.029, 0.28, 0.475, titanium)
  for (const x of [-1.97, 1.9]) tube(x, x + 0.04, 0.415, 0.475, blue)
  radial(
    6,
    (a) => sector(-0.45, -0.19, 0.393, 0.408, a - 0.17, a + 0.17, black, 10),
    0.27,
  )
  const rad = (x) => Math.min(1.059, 0.75 + 0.303 * (x + 2))
  const pitch = 0.68,
    twist = (x) => (x * T) / pitch + 0.7
  const levels = [
    [0.371, -0.059, shadow, 0.6],
    [0.445, -0.032, steel, 0.56],
    [0.946, -0.032, mirror, 1],
    [0.966, -0.022, titanium, 1],
    [1, -0.02, mirror, 1],
    [1, 0.02, mirror, 1],
    [0.966, 0.025, steel, 1],
    [0.94, 0.032, steel, 1],
    [0.45, 0.032, steel, 0.64],
    [0.37, 0.059, shadow, 0.6],
  ]
  const pointOn = (x, i) => {
    const [f, s] = levels[i],
      t = twist(x),
      r = f < 0.5 ? f : rad(x) * f
    return [x + s, S(t) * r, C(t) * r]
  }
  for (let i = 0; i < levels.length - 1; i++) {
    for (let j = 0; j <= 850; j++) {
      const x = mix(-1.984, 1.923, j / 850)
      for (let k = 0; k < 2; k++) {
        const pt = pointOn(x, i + k),
          a = pointOn(x + 0.0001, i + k).map((v, j) => v - pt[j]),
          b = pointOn(x, i + 1).map((v, j) => v - pointOn(x, i)[j])
        const norm = [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0],
          ],
          len = Math.hypot(...norm)
        const n = point(
          ...pt,
          ...norm.map((v) => v / len),
          i === 4 && j % 8 === 0 ? graphite : levels[i][2],
          levels[i + k][3],
        )
        if (j && k) quad(n - 3, n - 1, n, n - 2)
      }
    }
  }
  // Window through the cylindrical shell.
  part = 7
  const start = 1.42,
    stop = T - 0.78
  sector(-0.85, 2.117, 1.106, 1.207, start, stop, steel)
  tube(-0.84, -0.749, 1.102, 1.26, steel, 0.016)
  tube(-0.744, -0.707, 1.103, 1.221, titanium, 0.005)
  tube(1.984, 2.127, 1.1, 1.26, steel)
  tube(1.91, 1.997, 1.105, 1.222, blue)
  for (const a of [start, stop]) {
    for (let x = -0.58; x < 1.91; x += 0.4) {
      const t = a + (a === start ? 0.061 : -0.061)
      const p = (u, v, r) => [x + u, r * S(t) + v * C(t), r * C(t) - v * S(t)]
      for (let k = 0; k < 8; k++)
        face(
          p(0.034 * C((k * PI) / 4), 0.034 * S((k * PI) / 4), 1.212),
          p(0.034 * C(((k + 1) * PI) / 4), 0.034 * S(((k + 1) * PI) / 4), 1.212),
          p(0, 0, 1.212),
          p(0, 0, 1.212),
          black,
          1,
        )
    }
  }
  bolts(-0.747, 1.22, 0.032, 24, 1)
  // Wide end, liquid discharge windows, adjustable weirs and fasteners.
  part = 8
  bearing(2.035, 0.207, 0.4, 0.22)
  tube(2.275, 2.314, 0.21, 0.462, blue)
  tube(2.319, 2.356, 0.205, 0.442, black)
  part = 9
  tube(2.127, 2.351, 0.468, 1.26, steel, 0.026)
  tube(2.35, 2.479, 0.206, 0.54, steel)
  tube(2.455, 2.977, 0.2, 0.292, mirror)
  tube(2.159, 2.215, 1.248, 1.271, blue)
  bolts(2.355, 1.151, 0.054, 18, 1)
  radial(6, (a) => {
    sector(2.341, 2.364, 0.65, 0.993, a - 0.257, a + 0.257, shadow, 14)
    sector(2.36, 2.394, 0.572, 0.779, a - 0.315, a + 0.315, titanium, 16)
    sector(2.114, 2.135, 0.653, 0.991, a - 0.261, a + 0.261, graphite, 14)
    for (const k of [-1, 1])
      tube(2.39, 2.417, 0.004, 0.042, black, 0.005, {
        y: 0.676 * S(a + 0.202 * k),
        z: 0.676 * C(a + 0.202 * k),
        n: 8,
      })
  })
  part = 10
  bearing(2.581, 0.294, 0.565, 0.34)
  part = 11
  tube(2.926, 3.161, 0.215, 0.732, steel)
  tube(3.02, 3.075, 0.713, 0.746, blue)
  bolts(2.92, 0.616, 0.058, 12)
  part = 12
  tube(2.08, 3.328, 0.015, 0.155, steel)
  radial(14, (t) => sector(2.11, 3.243, 0.149, 0.184, t - 0.093, t + 0.093, steel, 4))
  // The decanter's drive uses the same three-pinion stage as the dedicated
  // gearbox view. Here the casing is steel to match the rotating assembly.
  const drive = getMesh(planetary),
    baseIndex = verts.length / 9
  const v = drive.vertices
  for (let i = 0; i < v.length; i += 9) {
    const k = v[i + 8],
      a = planetAzimuth(k - 4),
      planet = k >= 4 && k < 7
    const y = v[i + 1] + (planet ? orbitRadius * S(a) : 0)
    const z = v[i + 2] + (planet ? orbitRadius * C(a) : 0)
    const mat = v[i + 6]
    part = k < 3 ? 14 : 13
    point(
      3.794 + 0.591 * v[i],
      0.591 * y,
      0.591 * z,
      v[i + 3],
      v[i + 4],
      v[i + 5],
      mat === 7 ? steel : mat === 9 ? blue : mat,
      v[i + 7],
    )
  }
  for (const k of drive.indices) indices.push(baseIndex + k)
  return result()
}

// Real-time studio reflections. The model uses a view-space camera looking down -Z.
const vertexSource = `#version 300 es
precision highp float;
layout(location=0) in vec3 xyz;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 meta;
uniform vec4 station[40];
uniform vec2 offsetYZ[40];
uniform vec4 view;
uniform vec4 screen;
uniform float focal;
uniform vec2 cycle;
out vec3 N, eye, local;
out float ao;
flat out float material,chosen;
vec3 camera(vec3 p,vec2 spin){
 p.yz=mat2(spin.y,-spin.x,spin.x,spin.y)*p.yz;
 p.xz=mat2(view.y,-view.x,view.x,view.y)*p.xz;
 p.xy=mat2(view.w,view.z,-view.z,view.w)*p.xy;
 return p;
}
void main(){
 vec4 st=station[int(meta.z)];
 vec3 position=xyz;
 if(meta.x==17.&&cycle.x==2.){
  float cut=smoothstep(.22,.68,cycle.y)*(1.-smoothstep(.84,.995,cycle.y));
  position.yz*=1.+cut*.125*(1.-smoothstep(1.04,1.175,length(xyz.yz)));
 }
 if(meta.x==18.){
  float cake=smoothstep(.03,.85,cycle.y);
  position.yz*=mix(1.215/length(xyz.yz),1.,cake);
 }
 if(meta.x==19.){
  float phase=fract(7.*cycle.y+floor((xyz.x+1.37)/.124)*.411+sign(xyz.y)*.268);
  position.y+=sign(position.y)*phase*.53;
  position.x+=.035*phase;
 }
 vec3 vo=camera(position+vec3(st.x,0.,0.),st.yz)+camera(vec3(0.,offsetYZ[int(meta.z)]),vec2(0.,1.));
 float dist=1.-vo.z/focal;
 gl_Position=vec4(vo.xy*screen.xy+screen.zw*dist,-vo.z/30.,dist);
 N=camera(normal,st.yz);
 eye=vec3(0.,0.,focal)-vo;
 ao=meta.y;material=meta.x;chosen=st.w;local=xyz;
}`
const fragmentSource = `#version 300 es
precision highp float;
in vec3 N,eye,local;
in float ao;
flat in float material,chosen;
uniform vec2 cycle;
out vec4 outColor;
float streak(float x,float w,float edge){
 return 1.-smoothstep(w,w+edge,abs(x));
}
float grain(vec2 p){
 vec3 x=fract(p.xyx*.1031);
 x+=dot(x,x.yzx+33.33);
 return fract((x.x+x.y)*x.z);
}
void main(){
 vec3 v=normalize(eye),n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float f=1.-max(0.,dot(n,v));
 float up=r.y+.18*r.x;
 float rad=length(local.yz);
 float theta=atan(local.y,local.z);
 if(material>=18.&&cycle.x!=4.)discard;
 if(cycle.x==4.&&eye.z<16.976&&rad>.77&&material!=19.)discard;
 if(cycle.x==5.&&local.z>.14&&rad>1.39&&local.x>-.53&&local.x<1.33)discard;
 if(material==17.&&cycle.x!=2.)discard;
 if(cycle.x==2.&&eye.z<16.97&&rad>.975)discard;
 if(cycle.x==3.&&eye.z<16.93&&rad>.52)discard;
 float g=grain(floor(vec2(local.x*830.+rad*712.,theta*4.)));
 float rings=grain(floor(vec2(rad*1230.+local.x*1300.,22.)));
 float noise=grain(gl_FragCoord.xy);
 float rough=material==1.?.38:1.;
 float s=(g-.5)*.037+(rings-.5)*.048+(noise-.5)*.026;
 float i=up+s*.27;
 float front=pow(abs(dot(n,normalize(vec3(-.62,-.28,.72)))),12.);
 vec3 C=vec3(.118,.127,.14)+vec3(.215,.236,.26)*(.51+.48*i);
 C+=vec3(.27,.282,.293)*streak(i-.64,.13,.38);
 C+=vec3(.69,.71,.75)*streak(i-.68,.023,.113*rough);
 C+=vec3(.41,.48,.56)*streak(i+.79,.012,.27);
 C+=vec3(.33,.35,.37)*streak(i+.74,.022,.053*rough);
 C+=vec3(.28,.31,.36)*streak(i-.035,.009,.122*rough);
 C+=vec3(.45,.53,.6)*streak(r.x-.69,.024,.18*rough)*smoothstep(-.94,-.3,r.y);
 C+=vec3(.46,.48,.50)*streak(r.x+.83,.08,.175*rough);
 C-=.105*streak(i+.38,.1,.15);
 C+=vec3(.3,.45,.61)*pow(f,3.);
 float lathe=sin(theta*3.+local.x*.19-.65)+.38*sin(theta*6.-.4);
 C=mix(C,C*.77+vec3(.22,.23,.24)*(.82+lathe),front*.83);
 C+=vec3(.12,.14,.17)*pow(max(0.,dot(r,normalize(vec3(-.3,.65,.7)))),7.);
 C+=s*rough;
 if(material==1.)C=C*1.09+.039;
 if(material==2.)C=C*.57+.045;
 if(material==3.)C=C*.155+vec3(.003,.007,.012);
 if(material==4.)C=vec3(.002,.34,.69)+C*vec3(.035,.43,.43)+.22*pow(max(0.,i),8.);
 if(material==5.)C=C*.39;
 if(material==6.)C=C*.44+.025;
 if(material==7.||material==9.){
  vec3 paint=material==7.?vec3(1.,.205,.019):vec3(.86,.066,.01);
  float k=dot(n,normalize(vec3(.25,.72,.62)));
  float gloss=streak(i-.7,.02,.13)+.48*streak(i+.71,.015,.18)+.32*streak(r.x-.69,.02,.16);
  C=paint*(.69+.41*k+.16*max(0.,n.z)+.09*lathe*front)+vec3(1.,.73,.5)*gloss*.56;
  C+=vec3(.4,.32,.28)*pow(f,3.)+.024*s;
 }
 if(material==8.)C=C*vec3(1.23,.805,.31)+vec3(.22,.095,.012);
 if(material==10.){
  vec2 p=vec2(local.x*9.5,theta*13.369015);
  p.x+=mod(floor(p.y),2.)*.5;
  float edge=length(fract(p)-.5);
  if(edge<.235)discard;
  C*=.44+.64*smoothstep(.241,.316,edge);
 }
 if(material==11.){
  float line=abs(fract(theta*30.55775)-.5);
  if(line<.088)discard;
  C=C*(.46+.57*smoothstep(.075,.32,line))+.039;
 }
 if(material==12.)C=vec3(.008,.104,.207)+C*vec3(.04,.315,.54)+.21*pow(max(0.,i),9.);
 if(material==13.)C=vec3(.61,.736,.77)*(.625+.41*min(1.,C.r)+s*1.5);
 if(material==14.)C=vec3(.28,.167,.076)*(.78+.4*C.r+noise*.5);
 if(material==15.)C=vec3(.02,.245,.53)+C*vec3(.048,.32,.51);
 if(material==16.)C=vec3(.067,.55,.61)+C*vec3(.24,.44,.32);
 if(cycle.x==1.&&material>=14.&&material<=16.){
  float dir=material==14.?1.:-1.;
  float gleam=fract(local.x*1.56-dir*cycle.y*3.+theta*.24);
  C+=vec3(.135,.17,.145)*smoothstep(.74,.98,gleam);
 }
 if(material==18.)C=vec3(.69,.493,.238)*(.78+.57*noise);
 if(material==19.)C=vec3(.06,.72,.978)+.13*C;
 if(material==17.)C=vec3(.47,.35,.14)*(.94+.43*noise);
 C=pow(max(C,vec3(.04)),vec3(1.1))*ao;
 if(chosen>.5)C=C*vec3(.73,.92,1.)+vec3(.02,.17,.28)*(.8+f);
 if(chosen<-.5)C*=.78;
 outColor=vec4(C,1.);
}`
function renderer(canvas, mesh) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power',
  })
  if (!gl) return software(canvas, mesh)
  const prog = gl.createProgram()
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ]) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(prog, sh)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  let current
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, 12 * i)
  }
  const uniform = (name) => gl.getUniformLocation(prog, name)
  const station = uniform('station[0]'),
    offset = uniform('offsetYZ[0]'),
    zero = new Float32Array(80),
    view = uniform('view'),
    screen = uniform('screen'),
    focal = uniform('focal'),
    cycle = uniform('cycle')
  gl.clearColor(0, 0, 0, 0)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  return (frame) => {
    const data = frame.mesh || mesh
    if (current !== data) {
      gl.bufferData(gl.ARRAY_BUFFER, data.vertices, gl.STATIC_DRAW)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW)
      current = data
    }
    gl.uniform2fv(offset, frame.offset || zero)
    gl.uniform2f(cycle, frame.mode || 0, frame.process || 0)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform4fv(station, frame.parts)
    gl.uniform4fv(view, frame.view)
    gl.uniform4f(
      screen,
      (2 * frame.scale) / frame.w,
      (2 * frame.scale) / frame.h,
      (frame.x * 2) / frame.w - 1,
      1 - (frame.y * 2) / frame.h,
    )
    gl.uniform1f(focal, frame.d)
    gl.drawElements(gl.TRIANGLES, current.indices.length, gl.UNSIGNED_INT, 0)
  }
}
// The same transform projects part markers and drives the software fallback.
function project(frame, k, x, y = 0, z = 0, normal = false) {
  const [a, b, c, d] = frame.view
  const p = frame.parts,
    i = k * 4,
    s = p[i + 1],
    t = p[i + 2]
  if (!normal) x += p[i]
  const offset = normal ? null : frame.offset
  const v = t * y + s * z + (offset?.[k * 2] || 0),
    w = t * z - s * y + (offset?.[k * 2 + 1] || 0),
    u = b * x + a * w
  const X = d * u - c * v,
    Y = c * u + d * v,
    Z = b * w - a * x
  if (normal) return [X, Y, Z]
  const px = frame.scale / (1 - Z / frame.d)
  return [frame.x + px * X, frame.y - px * Y, Z]
}
// Depth-buffered triangle rendering when WebGL is unavailable.
function software(canvas, mesh) {
  const ctx = canvas.getContext('2d')
  let buf = new Float32Array(0)
  return (f) => {
    const data = f.mesh || mesh,
      v = data.vertices,
      idx = data.indices
    if (buf.length < (v.length / 9) * 6) buf = new Float32Array((v.length / 9) * 6)
    const w = canvas.width,
      h = canvas.height,
      layer = ctx.createImageData(w, h)
    const colors = layer.data,
      zBuffer = new Float32Array(w * h).fill(-100)
    for (let i = 0, j = 0; i < v.length; i += 9, j += 6) {
      const part = v[i + 8],
        tag = v[i + 6]
      const radius = Math.hypot(v[i + 1], v[i + 2])
      const growth =
        tag === 18 ? mix(1.215 / radius, 1, ease(0.03, 0.85, f.process || 0)) : 1
      const flow =
        tag === 19
          ? 0.53 *
            Math.sign(v[i + 1]) *
            ((7 * (f.process || 0) +
              Math.floor((v[i] + 1.37) / 0.124) * 0.411 +
              1 +
              Math.sign(v[i + 1]) * 0.268) %
              1)
          : 0
      const pos = project(f, part, v[i], growth * v[i + 1] + flow, growth * v[i + 2])
      buf[j] = (pos[0] * w) / f.w
      buf[j + 1] = (pos[1] * h) / f.h
      buf[j + 2] = pos[2]
      const [x, y, z] = project(f, part, v[i + 3], v[i + 4], v[i + 5], true),
        a = 2 * z * (y + x * 0.2)
      const light =
        (0.22 +
          0.1 * a +
          0.81 * Math.exp(-38 * (a - 0.65) ** 2) +
          0.55 * Math.exp(-17 * (a + 0.72) ** 2) +
          0.24 * Math.exp(-80 * a * a) +
          0.15 * (1 - Math.abs(z))) *
        v[i + 7]
      const b = light * [1, 1.4, 0.56, 0.16, 1, 0.43, 0.6][tag],
        tone = f.parts[part * 4 + 3]
      buf[j + 3] = tag === 4 ? 2 : b * 235
      buf[j + 4] = tag === 4 ? 145 : b * 248 + (tone > 0 ? 23 : 0)
      buf[j + 5] = tag === 4 ? 231 : b * 264 + (tone > 0 ? 87 : 0)
      if (tag >= 7 && tag <= 9) {
        const rgb = tag === 8 ? [252, 166, 59] : tag === 7 ? [255, 64, 7] : [221, 20, 4]
        for (let k = 0; k < 3; k++)
          buf[j + 3 + k] = rgb[k] * (0.72 + light * 0.79) + Math.max(0, light - 0.8) * 120
      }
      if (tag >= 10) {
        const rgb = [
          [210, 226, 248],
          [171, 184, 211],
          [4, 88, 153],
          [186, 203, 224],
          [137, 93, 46],
          [10, 110, 224],
          [33, 195, 206],
          [134, 97, 55],
          [162, 115, 60],
          [16, 193, 245],
        ][tag - 10]
        for (let k = 0; k < 3; k++) buf[j + 3 + k] = rgb[k] * (0.435 + light * 0.98)
      }
    }
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 6,
        b = idx[i + 1] * 6,
        c = idx[i + 2] * 6
      if (v[idx[i] * 9 + 6] >= 18 && f.mode !== 4) continue
      if (
        f.mode === 4 &&
        buf[a + 2] > 0.04 &&
        v[idx[i] * 9 + 6] !== 19 &&
        Math.hypot(v[idx[i] * 9 + 1], v[idx[i] * 9 + 2]) > 0.77
      )
        continue
      if (f.mode === 5) {
        const k = idx[i] * 9
        if (
          v[k + 2] > 0.14 &&
          Math.hypot(v[k + 1], v[k + 2]) > 1.39 &&
          v[k] > -0.53 &&
          v[k] < 1.33
        )
          continue
      }
      if (v[idx[i] * 9 + 6] === 17 && f.mode !== 2) continue
      if (
        (f.mode === 2 || f.mode === 3) &&
        buf[a + 2] > 0.04 &&
        Math.hypot(v[idx[i] * 9 + 1], v[idx[i] * 9 + 2]) > (f.mode === 2 ? 0.975 : 0.52)
      )
        continue
      const x = buf[a],
        y = buf[a + 1],
        dx = buf[b] - x,
        dy = buf[b + 1] - y,
        ex = buf[c] - x,
        ey = buf[c + 1] - y
      const det = dx * ey - dy * ex
      if (Math.abs(det) < 0.003) continue
      const top = Math.max(0, Math.floor(y + Math.min(0, dy, ey))),
        btm = Math.min(h - 1, y + Math.max(0, dy, ey))
      const left = Math.max(0, Math.floor(x + Math.min(0, dx, ex))),
        right = Math.min(w - 1, x + Math.max(0, dx, ex))
      for (let py = top; py <= btm; py++)
        for (let px = left; px <= right; px++) {
          const u = ((px - x) * ey - (py - y) * ex) / det,
            vv = ((py - y) * dx - (px - x) * dy) / det,
            r = 1 - u - vv
          if (u < 0 || vv < 0 || r < 0) continue
          const z = r * buf[a + 2] + u * buf[b + 2] + vv * buf[c + 2],
            p = py * w + px
          if (z < zBuffer[p]) continue
          zBuffer[p] = z
          for (let k = 0; k < 3; k++)
            colors[p * 4 + k] =
              r * buf[a + 3 + k] + u * buf[b + 3 + k] + vv * buf[c + 3 + k]
          colors[p * 4 + 3] = 255
        }
    }
    ctx.putImageData(layer, 0, 0)
  }
}

// All three planets have their own local axes. The ring, sun and planet pitches
// use the same module. 24 / 24 / 72 lets all three planets mesh at 120 degrees.
const planetPitch = 0.315,
  orbitRadius = 2 * planetPitch
const planetAzimuth = (i) => Math.PI * 0.5 + (i * Math.PI * 2) / 3
const planetary = {
  title: 'Inside the gearbox',
  eyebrow: 'Planetary drive',
  detail: 'Planetary gearbox',
  initial: 4,
  build: buildPlanetary,
  markers: [
    [1, -1.012, -0.3, 0.11],
    [0, -1.055, 0.78, -0.861],
    [9, 0.32, 0.41, 1.16],
  ],
  stations: [
    [-0.94, -8.66, 0],
    [-0.681, -6.46, 1],
    [-0.585, -4.37, 2],
    [0.42, -2.54, 3],
    [0, -0.38, 4],
    [0, -0.38, 4],
    [0, -0.38, 4],
    [0, 1.97, 5],
    [0.22, 4.36, 6],
    [0.09, 7.4, 7],
  ],
  parts: [
    [
      'Front cover',
      0,
      'The bolted cover locates the front bearing and seals the housing around the output hub.',
      ['Retaining cover', 'Socket screws', 'Seal'],
    ],
    [
      'Output shaft',
      1,
      'The carrier turns the output hub. Its internal splines engage the mating shaft to transmit torque.',
      ['Splined bore', 'Output flange', 'Bearing journal'],
    ],
    [
      'Main bearing',
      2,
      'The bearing supports the output hub while it turns relative to the housing.',
      ['Inner race', 'Rolling elements', 'Outer race'],
    ],
    [
      'Sun gear',
      3,
      'The central gear meshes with all three planet gears. Its shaft runs through the center of the carrier.',
      ['Sun pinion', 'Shaft', 'Shaft splines'],
    ],
    [
      'Planet gears',
      4,
      'Three pinions mesh with the sun and ring. Each turns on its own pin while the carrier moves them around the sun.',
      ['Three planet pinions', 'Pinion bearings', 'Thrust washers'],
    ],
    [
      'Ring gear',
      7,
      'Teeth on the inside of the ring engage the outer edges of all three planet gears.',
      ['Internal teeth', 'Locating shoulder'],
    ],
    [
      'Carrier',
      8,
      'The carrier holds the planet pins at equal intervals and transfers their motion to the output hub.',
      ['Carrier plate', 'Three planet pins', 'Retainers'],
    ],
    [
      'Housing',
      9,
      'The cylindrical casing surrounds the gear train and retains the lubricant. Its rear bore supports the central shaft.',
      ['Barrel', 'Rear cover', 'Shaft seal'],
    ],
  ],
  spans: [
    [3.42, 3.06],
    [2.87, 2.57],
    [2.44, 2.06],
    [2.18, 1.41],
    [2.64, 2.31],
    [2.88, 2.58],
    [2.62, 2.29],
    [3.95, 3.42],
  ],
  buildFrame: gearFrame,
}

function buildPlanetary({
  station,
  face,
  tube,
  revolve,
  radial,
  sector,
  bearing,
  PI,
  T,
  S,
  C,
  steel,
  mirror,
  titanium,
  black,
  shadow,
  graphite,
  enamel,
  bronze,
  lacquer,
}) {
  // A band bounded by an involute flank, end faces, and a fine ground edge.
  function teeth(l, r, count, pitch, inside, phase, mat) {
    const mod = (2 * pitch) / count,
      sg = inside ? -1 : 1,
      step = T / count,
      base = pitch * C(PI / 9)
    const root = pitch - sg * 1.22 * mod,
      tip = pitch + sg * mod
    const inv = (r) => {
      const t = Math.acos(Math.min(1, base / r))
      return Math.tan(t) - t
    }
    const angle = (r) => Math.max(step * 0.054, step * 0.236 + sg * (inv(pitch) - inv(r)))
    const pt = (x, a, r) => [x, S(a) * r, C(a) * r]
    const path = []
    for (let j = 0; j <= 6; j++) {
      const radius = mix(root, tip, j / 6)
      path.push([-angle(radius), radius])
    }
    path.push(
      ...path
        .slice()
        .reverse()
        .map(([a, r]) => [-a, r]),
    )
    radial(
      count,
      (t) => {
        const v = (i, x, dr = 0, da = 0) => pt(x, t + path[i][0] + da, path[i][1] + dr)
        for (let j = 0; j < path.length - 1; j++) {
          const c = j + 1
          face(
            v(j, l + 0.007),
            v(c, l + 0.007),
            v(c, r - 0.007),
            v(j, r - 0.007),
            j === 6 ? mirror : mat,
            j === 6 ? 1 : 0.86,
          )
          for (const side of [-1, 1]) {
            const x = side === -1 ? l : r,
              b = x - side * 0.007
            const e = (i) => v(i, x, -sg * 0.0025, -Math.sign(path[i][0]) * 0.002)
            face(v(j, b), v(c, b), e(c), e(j), mirror, 1)
          }
        }
        for (let j = 0; j < 6; j++)
          for (const x of [l, r]) {
            const e = (i) => v(i, x, -sg * 0.0025, -Math.sign(path[i][0]) * 0.002)
            face(e(j), e(j + 1), e(12 - j), e(13 - j), mat, 1)
          }
      },
      phase,
    )
    return root
  }
  // Shallow counterbores rather than protruding bolts on the painted face.
  function screws(x, r, size, count, paint, phase = 0) {
    radial(
      count,
      (a, u, v) => {
        const opts = { y: r * u, z: r * v, n: 20 }
        revolve(
          [
            [x - 0.002, size, paint],
            [x - 0.008, size * 0.94, black],
            [x - 0.008, size * 0.75, paint],
            [x - 0.012, size * 0.67, paint],
            [x - 0.012, 0.0001],
          ],
          paint,
          opts,
        )
        revolve(
          [
            [x - 0.013, 0],
            [x - 0.013, size * 0.425],
          ],
          black,
          { ...opts, n: 6, from: a, to: a + T, faceted: true, shade: 0.63 },
        )
      },
      phase,
    )
  }
  function spline(l, r, ri, ro, num, mat) {
    radial(num, (a) => sector(l, r, ri, ro, a - 1.42 / num, a + 1.42 / num, mat, 3))
  }
  station(0)
  // Painted nose ring and thin joint, surrounding the inset steel flange.
  revolve([
    [-1.064, 1.049, lacquer],
    [-1.064, 1.285, enamel],
    [-1.038, 1.311, lacquer],
    [-0.881, 1.311, enamel],
    [-0.871, 1.301, shadow],
    [-0.871, 0.837, titanium],
    [-0.916, 0.837, black],
    [-0.925, 1.035, mirror],
    [-1.053, 1.035, lacquer],
    [-1.064, 1.049],
  ])
  tube(-0.873, -0.861, 1.19, 1.294, black, 0.002)
  screws(-1.064, 1.171, 0.061, 12, lacquer, 0.14)
  screws(-1.064, 1.18, 0.029, 6, black, 0.402)
  tube(-1.057, -0.957, 1.006, 1.036, black, 0.005)
  station(1)
  // Stepped steel face, six socket holes and a recessed female output spline.
  revolve([
    [-1.068, 0.257, mirror],
    [-1.068, 0.307, steel],
    [-1.049, 0.325, graphite],
    [-0.988, 0.325, steel],
    [-0.966, 0.365, steel],
    [-0.947, 0.53, mirror],
    [-0.947, 0.59, titanium],
    [-0.973, 0.614, mirror],
    [-0.979, 0.665, steel],
    [-1.036, 0.699, steel],
    [-1.036, 0.976, mirror],
    [-1.014, 1.001, titanium],
    [-0.926, 1.001, steel],
    [-0.905, 0.431, mirror],
    [-0.39, 0.431, titanium],
    [-0.359, 0.396, steel],
    [-0.359, 0.276, black],
    [-1.044, 0.276, mirror],
    [-1.068, 0.257],
  ])
  tube(-1.041, -1.029, 0.707, 0.721, mirror, 0.004)
  tube(-1.041, -1.032, 0.964, 0.977, mirror, 0.003)
  tube(-1.049, -1.042, 0.323, 0.341, titanium)
  spline(-1.048, -0.392, 0.232, 0.279, 24, graphite)
  screws(-1.036, 0.836, 0.073, 6, graphite, 0.19)
  tube(-0.385, -0.256, 0.297, 0.836, titanium, 0.017)
  tube(-0.266, -0.233, 0.287, 0.847, steel, 0.011)
  screws(-0.385, 0.633, 0.074, 3, black, PI / 2)
  station(2)
  bearing(-0.815, 0.432, 0.835, 0.375)
  tube(-0.864, -0.814, 0.449, 0.811, black, 0.006)
  tube(-0.863, -0.811, 0.591, 0.641, titanium, 0.005)
  station(3)
  const sunRoot = teeth(-0.205, 0.201, 24, planetPitch, false, 0, bronze)
  tube(-0.205, 0.201, 0.113, sunRoot + 0.001, bronze, 0.002)
  tube(-0.216, 0.246, 0.074, 0.188, bronze, 0.007)
  tube(-0.228, 1.123, 0.045, 0.133, steel, 0.012)
  tube(-0.228, -0.213, 0.078, 0.132, mirror, 0.004)
  tube(0.218, 0.549, 0.115, 0.177, mirror, 0.008)
  tube(0.568, 0.813, 0.121, 0.165, titanium, 0.007)
  tube(0.82, 0.86, 0.115, 0.15, mirror)
  spline(0.866, 1.086, 0.132, 0.149, 22, steel)
  for (let j = 0; j < 3; j++) {
    station(4 + j)
    const root = teeth(-0.201, 0.201, 24, planetPitch, false, PI / 24, steel)
    tube(-0.201, 0.201, 0.177, root + 0.001, steel, 0.002)
    tube(-0.205, 0.205, 0.174, 0.228, titanium, 0.005)
    tube(-0.213, 0.213, 0.145, 0.188, mirror, 0.01)
    tube(-0.215, 0.215, 0.101, 0.15, graphite, 0.007)
    tube(-0.216, 0.216, 0.097, 0.12, mirror, 0.004)
    radial(14, (a, u, v) =>
      tube(-0.217, 0.217, 0, 0.012, steel, 0.002, { n: 8, y: u * 0.137, z: v * 0.137 }),
    )
  }
  station(7)
  const ringRoot = teeth(-0.224, 0.224, 72, planetPitch * 3, true, 0, titanium)
  tube(-0.224, 0.224, ringRoot - 0.001, 1.152, steel, 0.003, { n: 192 })
  tube(-0.234, -0.222, 1.064, 1.118, mirror, 0.003)
  tube(-0.151, -0.117, 1.138, 1.175, titanium, 0.004)
  tube(0.109, 0.16, 1.139, 1.175, mirror, 0.005)
  screws(-0.224, 1.026, 0.024, 12, graphite, 0.05)
  station(8)
  tube(0.233, 0.433, 0.182, 0.858, titanium, 0.014)
  tube(0.235, 0.45, 0.19, 0.322, steel, 0.012)
  tube(0.235, 0.427, 0.807, 0.898, mirror, 0.013)
  radial(
    3,
    (a, u, v) => {
      const o = { y: u * orbitRadius, z: v * orbitRadius, n: 48 }
      tube(-0.334, 0.471, 0.012, 0.096, mirror, 0.007, o)
      tube(-0.225, -0.215, 0.016, 0.094, steel, 0.006, o)
      tube(0.426, 0.493, 0.01, 0.173, steel, 0.012, o)
      sector(0.221, 0.239, 0.37, 0.705, a + 0.619, a + 1.476, shadow, 18)
      sector(0.429, 0.453, 0.37, 0.705, a + 0.619, a + 1.476, graphite, 18)
    },
    PI / 2,
  )
  screws(0.231, 0.239, 0.034, 6, black)
  station(9)
  // The barrel and rear raised bands echo the supplied shop photograph.
  revolve([
    [-0.862, 1.188, mirror],
    [-0.862, 1.284, enamel],
    [-0.849, 1.302, enamel],
    [0.516, 1.302, lacquer],
    [0.523, 1.294, enamel],
    [0.955, 1.294, enamel],
    [0.988, 1.264, lacquer],
    [0.988, 1.219, titanium],
    [0.964, 1.183, shadow, 0.57],
    [-0.845, 1.183, mirror, 0.75],
    [-0.862, 1.188],
  ])
  for (const x of [0.498, 0.841]) {
    revolve([
      [x, 1.291, lacquer],
      [x + 0.005, 1.315, enamel],
      [x + 0.024, 1.34, enamel],
      [x + 0.091, 1.34, lacquer],
      [x + 0.103, 1.32, lacquer],
      [x + 0.103, 1.291],
    ])
  }
  tube(0.793, 1.027, 0.186, 1.204, lacquer, 0.014)
  tube(0.784, 1.041, 0.178, 0.55, titanium, 0.014)
  tube(0.755, 1.071, 0.165, 0.304, mirror, 0.015)
  tube(0.742, 1.083, 0.149, 0.203, black, 0.012)
  screws(-0.863, 1.233, 0.036, 12, black, 0.14)
}

// With the ring fixed in the housing frame the sun turns four times for
// each turn of the carrier. The pinions spin twice in the opposite direction.
function gearMotion(f, caseAngle, carrier, spread = 0) {
  const pose = [
    caseAngle,
    caseAngle + carrier,
    caseAngle,
    caseAngle + 4 * carrier,
    caseAngle - 2 * carrier,
    caseAngle - 2 * carrier,
    caseAngle - 2 * carrier,
    caseAngle,
    caseAngle + carrier,
    caseAngle,
  ]
  pose.forEach((a, k) => {
    f.parts[k * 4 + 1] = Math.sin(a)
    f.parts[k * 4 + 2] = Math.cos(a)
  })
  f.offset = new Float32Array(20)
  for (let j = 0; j < 3; j++) {
    const t = planetAzimuth(j) + caseAngle + carrier,
      r = orbitRadius + spread
    f.offset.set([r * Math.sin(t), r * Math.cos(t)], (j + 4) * 2)
  }
}
function gearFrame(w, h, p, phone, boxTop, boxWidth, selected) {
  const center = ease(0.145, 0.36, p),
    lift = ease(0.215, 0.382, p),
    spread = ease(0.5, 0.808, p)
  const yaw = mix(mix(0.887, 1.095, center), phone ? 0.52 : 0.492, spread)
  const roll = mix(
    mix(0.323, phone ? -Math.PI / 2 : 0.102, center),
    phone ? -Math.PI / 2 : 0.021,
    spread,
  )
  const start = phone ? boxWidth * 0.207 : Math.min(w * 0.153, h * 0.263)
  const middle = phone ? Math.min(w * 0.245, h * 0.095) : Math.min(w * 0.109, h * 0.243)
  const end = phone
    ? Math.min((h * 0.638) / 16.8, w * 0.109)
    : Math.min((w * 0.905) / 16.82, h * 0.113)
  const cam = mix(11.4, 78, center) + spread * 16
  const f = {
    w,
    h,
    d: cam,
    x: mix(
      phone ? w * 0.497 : w * 0.725,
      w * (phone ? 0.5 : 0.5 + 0.017 * spread),
      center,
    ),
    y: mix(
      phone ? boxTop + boxWidth * 0.33 : h * 0.439,
      h * (phone ? 0.467 : 0.48),
      center,
    ),
    scale: 1 / mix(1 / mix(start, middle, center), 1 / end, spread),
    view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
    parts: new Float32Array(40),
  }
  planetary.stations.forEach(([home, open, g], k) => {
    const drift = k < 3 ? -5.24 : k === 9 ? 6.58 : 0
    const dx = mix(drift * lift, open - home, spread)
    f.parts.set([dx, 0, 1, p > 0.744 ? (g === selected ? 1 : -1) : 0], 4 * k)
  })
  const spin = 2 * Math.PI * ease(0, 0.79, p),
    carrier = 2 * Math.PI * ease(0.155, 0.794, p)
  gearMotion(f, spin, carrier, 0.268 * spread)
  return f
}

// Section through a self-cleaning separator bowl. Negative X is the feed end.
// Each conical plate has its own station, so the stack can open progressively.
const discCount = 18
// Make the first two gaps wide enough to see the full cone profile, then
// keep a more closely spaced run of discs to show how the stack nests.
function spreadDisc(j) {
  return j === 0 ? -1.62 : j === 1 ? -0.37 : j === 2 ? 0.39 : 0.655 + (j - 3) * 0.058
}
const separator = {
  title: 'Inside a disc stack',
  eyebrow: 'Separator bowl',
  detail: 'Disc stack separator',
  initial: 4,
  build: buildSeparator,
  buildFrame: discFrame,
  markers: [
    [3, -0.754, 0.98, 0.407],
    [13, 0.034, 0.054, 1.225],
    [0, -2.075, -0.036, 0.178],
  ],
  stations: [
    [-1.242, -10.37, 0],
    [-1.58, -8.32, 1],
    [0.206, -6.93, 2],
    [-0.747, -5.2, 2],
    [-0.779, -3.04, 3],
    ...Array.from({ length: discCount }, (_, j) => [
      -0.678 + 0.036 * j,
      spreadDisc(j),
      4,
    ]),
    [-0.355, 3.33, 5],
    [0.615, 5.6, 6],
    [0.788, 7.7, 7],
    [1.715, 10.39, 8],
  ],
  parts: [
    [
      'Feed pipe',
      0,
      'The stationary feed pipe carries the incoming mixture down the center of the bowl to the distributor.',
      ['Inlet flange', 'Feed tube'],
    ],
    [
      'Paring disc',
      1,
      'The stationary paring disc collects clarified liquid as it spins in the upper chamber and directs it to the outlet.',
      ['Paring disc', 'Outlet neck'],
    ],
    [
      'Bowl hood',
      3,
      'The conical hood closes the upper bowl. The large lock ring holds it against the bowl body.',
      ['Bowl hood', 'Lock ring', 'Bowl seal'],
    ],
    [
      'Top disc',
      4,
      'This heavier cone caps the stack and guides the lighter liquid toward the center.',
      ['Top disc', 'Outlet collar'],
    ],
    [
      'Disc stack',
      13,
      'Thin cones divide the flow into narrow layers so particles have less distance to travel. Spacers keep the gaps open.',
      ['Conical discs', 'Radial spacers', 'Feed holes'],
    ],
    [
      'Distributor',
      23,
      'The distributor brings the feed up to speed and directs it into the gaps between the stacked discs.',
      ['Distributor tube', 'Disc carrier', 'Distributing cone'],
    ],
    [
      'Sliding piston',
      24,
      'Operating water moves the piston. When it drops, the discharge ports open and the accumulated solids leave the bowl.',
      ['Sliding bowl bottom', 'Liner', 'Seal ring'],
    ],
    [
      'Bowl body',
      25,
      'Solids collect near the outer wall of the rotating bowl. Ports around the rim allow them to discharge.',
      ['Bowl bottom', 'Discharge ports', 'Spindle seat'],
    ],
    [
      'Spindle',
      26,
      'The spindle supports the bowl on a tapered seat and transmits rotation from the drive.',
      ['Spindle taper', 'Shaft', 'Bearing journals'],
    ],
  ],
  spans: [
    [3.28, 2.78],
    [1.93, 1.38],
    [4.53, 5.09],
    [3.64, 3.54],
    [5.18, 5.12],
    [4, 3.64],
    [4.07, 3.71],
    [4.72, 4.21],
    [2.72, 2.03],
  ],
}
function buildSeparator({
  station,
  face,
  tube,
  revolve,
  radial,
  sector,
  bolts,
  T,
  S,
  C,
  steel,
  mirror,
  titanium,
  black,
  blue,
  shadow,
  graphite,
}) {
  // Windows in the hood and upper disc show the nested cone edges at rest.
  const start = 1.12,
    stop = T - 1.03,
    cut = { from: start, to: stop, n: 112 }
  function section(profile, opt = cut) {
    revolve(profile, steel, opt)
    for (const t of [opt.from, opt.to]) {
      const pt = ([x, r]) => [x, S(t) * r, C(t) * r]
      const n = profile.length
      for (let j = 1; j < n / 2; j++)
        face(
          pt(profile[j - 1]),
          pt(profile[j]),
          pt(profile[n - j - 1]),
          pt(profile[n - j]),
          mirror,
          0.9,
        )
    }
  }
  function cone(x, r1, r2, h, gap, base, trim) {
    return [
      [x, r1, base, 0.66],
      [x + h - 0.009, r2 - 0.011, trim],
      [x + h, r2, trim],
      [x + h + gap, r2, titanium],
      [x + h + gap, r2 - 0.015, base, 0.68],
      [x + gap, r1, trim],
      [x, r1],
    ]
  }
  station(0)
  tube(-2.418, -0.055, 0.091, 0.148, mirror, 0.008)
  tube(-2.367, -2.19, 0.14, 0.196, steel)
  tube(-2.362, -2.285, 0.118, 0.382, steel, 0.014)
  tube(-2.32, -2.287, 0.344, 0.388, mirror)
  bolts(-2.362, 0.302, 0.031, 8)
  tube(-2.195, -2.166, 0.139, 0.179, blue)
  tube(-2.043, -1.927, 0.147, 0.176, titanium)
  station(1)
  tube(-1.943, -1.378, 0.153, 0.236, steel)
  tube(-1.973, -1.864, 0.154, 0.35, titanium, 0.018)
  tube(-1.935, -1.89, 0.246, 0.362, blue)
  tube(-1.471, -1.418, 0.232, 0.478, mirror)
  tube(-1.36, -1.309, 0.185, 0.479, steel)
  radial(12, (a) => sector(-1.422, -1.354, 0.23, 0.46, a, a + 0.241, titanium, 6))
  station(2)
  // Clamp ring with tool notches.
  tube(0.061, 0.337, 1.578, 1.745, titanium, 0.021)
  tube(0.057, 0.108, 1.564, 1.795, mirror, 0.014)
  tube(0.302, 0.348, 1.573, 1.798, steel)
  tube(0.235, 0.278, 1.706, 1.786, blue, 0.007)
  radial(18, (a) => sector(0.107, 0.217, 1.733, 1.794, a - 0.133, a + 0.133, steel, 8))
  for (let i = 0; i < 6; i++)
    tube(0.103 + i * 0.029, 0.115 + i * 0.029, 1.543, 1.587, steel, 0.002)
  station(3)
  // Upper chamber, outer sleeve, sloping hood and sealing lip.
  tube(-1.634, -1.516, 0.261, 0.648, titanium, 0.026)
  tube(-1.632, -1.547, 0.314, 0.562, steel, 0.013)
  bolts(-1.638, 0.491, 0.042, 12)
  tube(-1.54, -1.294, 0.511, 0.614, mirror)
  tube(-1.506, -1.46, 0.592, 0.637, blue)
  tube(-1.405, -1.354, 0.592, 0.633, graphite)
  section([
    [-1.32, 0.619, mirror],
    [-1.254, 0.667, steel],
    [-0.619, 1.497, mirror],
    [-0.555, 1.552, steel],
    [-0.487, 1.571, steel],
    [0.067, 1.571, mirror],
    [0.067, 1.473, shadow],
    [-0.457, 1.473, titanium],
    [-0.489, 1.462, titanium],
    [-0.534, 1.421, titanium],
    [-1.176, 0.597, titanium],
    [-1.32, 0.511, mirror],
  ])
  sector(-0.51, -0.43, 1.53, 1.6, start, stop, mirror)
  sector(-0.422, -0.367, 1.54, 1.581, start, stop, blue)
  sector(0.007, 0.085, 1.529, 1.659, start, stop, mirror)
  tube(-1.341, -1.283, 0.486, 0.641, mirror)
  tube(-1.312, -1.292, 0.583, 0.646, blue, 0.005)
  tube(0.005, 0.064, 1.45, 1.514, black)
  station(4)
  const lip = cone(-1.181, 0.38, 1.413, 0.743, 0.062, steel, mirror)
  section(lip.slice(0, -1))
  tube(-1.257, -1.149, 0.34, 0.445, mirror)
  sector(-0.434, -0.394, 1.384, 1.434, start, stop, mirror)
  for (let j = 0; j < discCount; j++) {
    station(5 + j)
    const x = -1.025 + 0.036 * j
    revolve(cone(x, 0.323, 1.319, 0.69, 0.016, steel, mirror), steel, { n: 104 })
    // Annular feed-hole rims follow the same cone slope as the thin plates.
    radial(9, (a) => {
      const conical = (r, t, depth) => [
        x + ((r - 0.323) * 0.69) / 0.996 + depth,
        S(t) * r,
        C(t) * r,
      ]
      for (let s = 0; s < 12; s++) {
        const point = (k, f) =>
          conical(
            0.762 + 0.068 * f * S((k * T) / 12),
            a + 0.095 * f * C((k * T) / 12),
            -0.004,
          )
        face(point(s, 1), point(s + 1, 1), point(s + 1, 0.8), point(s, 0.8), mirror, 0.99)
        face(
          point(s, 0.8),
          point(s + 1, 0.8),
          conical(0.762, a, -0.004),
          conical(0.762, a, -0.004),
          shadow,
          0.41,
        )
      }
      const t = a + 0.32
      face(
        conical(0.415, t, -0.005),
        conical(1.287, t, -0.005),
        conical(1.287, t + 0.021, -0.005),
        conical(0.415, t + 0.021, -0.005),
        mirror,
        1,
      )
      face(
        conical(0.415, t, -0.005),
        conical(1.287, t, -0.005),
        conical(1.287, t, 0.004),
        conical(0.415, t, 0.004),
        titanium,
        0.56,
      )
    })
  }
  station(23)
  tube(-1.164, 0.34, 0.172, 0.296, titanium)
  tube(-1.185, -1.112, 0.158, 0.318, steel)
  tube(-1.097, -1.057, 0.283, 0.32, blue)
  radial(6, (a) => sector(-1.054, -0.282, 0.275, 0.32, a - 0.112, a + 0.112, mirror, 4))
  revolve(cone(-0.315, 0.271, 1.336, 0.669, 0.073, titanium, mirror))
  tube(0.349, 0.437, 1.218, 1.347, steel)
  radial(9, (a) => sector(0.342, 0.403, 0.902, 1.262, a - 0.126, a + 0.126, graphite, 6))
  station(24)
  revolve([
    [0.518, 0.223, steel],
    [0.488, 0.948, steel],
    [0.436, 1.327, mirror],
    [0.35, 1.401, titanium],
    [0.227, 1.409, mirror],
    [0.227, 1.473, steel],
    [0.586, 1.473, mirror],
    [0.787, 0.72, steel],
    [0.794, 0.223, shadow],
    [0.518, 0.223],
  ])
  tube(0.572, 0.641, 1.352, 1.495, blue)
  tube(0.634, 0.673, 1.33, 1.426, black)
  tube(0.483, 0.766, 0.194, 0.462, mirror)
  station(25)
  revolve([
    [0.516, 1.522, mirror],
    [0.516, 1.701, steel],
    [0.615, 1.701, mirror],
    [0.699, 1.665, steel],
    [1.104, 1.076, mirror],
    [1.182, 0.892, titanium],
    [1.214, 0.501, steel],
    [1.346, 0.413, mirror],
    [1.346, 0.18, shadow],
    [0.879, 0.221, titanium],
    [0.872, 0.72, titanium],
    [0.715, 1.51, mirror],
    [0.516, 1.522],
  ])
  tube(0.343, 0.387, 1.491, 1.715, mirror)
  radial(18, (a) => sector(0.386, 0.518, 1.497, 1.695, a - 0.114, a + 0.114, titanium, 8))
  tube(0.536, 0.577, 1.587, 1.718, mirror, 0.009)
  tube(0.657, 0.701, 1.586, 1.681, blue, 0.008)
  tube(1.183, 1.264, 0.455, 0.742, mirror)
  bolts(1.265, 0.61, 0.052, 12, 1)
  station(26)
  revolve([
    [0.901, 0.001, steel],
    [0.901, 0.214, mirror],
    [1.392, 0.172, steel],
    [1.392, 0.26, mirror],
    [1.647, 0.26, titanium],
    [1.691, 0.197, mirror],
    [2.302, 0.197, steel],
    [2.344, 0.161, titanium],
    [2.344, 0.001, steel],
  ])
  tube(1.422, 1.526, 0.247, 0.373, titanium)
  tube(1.435, 1.466, 0.356, 0.379, blue)
  tube(1.728, 2.098, 0.185, 0.223, mirror)
  for (let j = 0; j < 5; j++)
    tube(2.146 + j * 0.033, 2.16 + j * 0.033, 0.191, 0.202, titanium, 0.003)
}
function discFrame(w, h, p, phone, top, r, selected) {
  const center = ease(0.145, 0.403, p),
    swing = phone ? 0 : ease(0.241, 0.535, p)
  const expand = ease(0.317, 0.797, p),
    fan = ease(0.494, 0.819, p)
  const yaw = mix(0.32, 0.228, expand) + 0.195 * Math.sin(center * Math.PI)
  const roll = mix(-Math.PI / 2, 0.016, swing)
  const size = phone
    ? Math.min((h * 0.646) / 22.98, w * 0.087)
    : Math.min((w * 0.914) / 22.98, h * 0.082)
  const initial = phone ? r * 0.136 : Math.min(w * 0.128, h * 0.165)
  const wider = phone ? initial : Math.min(w * 0.13, h * 0.162)
  const span = 4.87 + 17.09 * expand
  const scale =
    (mix(mix(initial, wider, center), (size * 21.96) / 4.87, expand) * 4.87) / span
  const f = {
    w,
    h,
    d: mix(13, 57, center) + expand * 29,
    x: mix(phone ? w * 0.482 : w * 0.714, w * (phone ? 0.5 : 0.522), center),
    y: mix(phone ? top + r * 0.338 : h * 0.447, h * (phone ? 0.461 : 0.478), center),
    scale,
    view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
    parts: new Float32Array(separator.stations.length * 4),
  }
  const spin = Math.PI * 2 * ease(0.005, 0.78, p)
  separator.stations.forEach(([home, open, g], i) => {
    const angle = i < 2 ? 0 : spin
    const dx = g === 4 ? mix(0.372 * expand, open - home, fan) : (open - home) * expand
    f.parts.set(
      [dx, Math.sin(angle), Math.cos(angle), p > 0.746 ? (g === selected ? 1 : -1) : 0],
      i * 4,
    )
  })
  return f
}

const peeler = {
  title: 'Inside a peeler',
  eyebrow: 'Horizontal filtration',
  detail: 'Horizontal peeler',
  initial: 2,
  build: buildPeeler,
  markers: [
    [1, -1.483, -0.501, -0.991],
    [0, -1.917, 0.42, 0.614],
    [4, 0.131, 0.267, 1.232],
  ],
  anchors: [[0, 0.616, 0.409], null, [0, 0, 0.763], [0, -0.338, 0]],
  stations: [
    [-0.652, -11.78, 0],
    [-1.36, -9, 1],
    [-0.528, -6.49, 2],
    [-0.702, -2.78, 3],
    [-0.162, 0.727, 4],
    [-0.109, 4.49, 5],
    [1.32, 7.96, 6],
    [1.733, 10.462, 7],
  ],
  parts: [
    [
      'Feed & wash',
      0,
      'The feed pipe spreads slurry into the rotating basket. A separate spray bar washes the solids retained on the filter.',
      ['Feed line', 'Wash pipe', 'Spray nozzles'],
    ],
    [
      'Front door',
      1,
      'The access door carries the pipe connections, viewing ports and discharge hardware. The rim clamps seal it to the housing.',
      ['Sight glasses', 'Hinge', 'Locking clamps'],
    ],
    [
      'Peeler knife',
      2,
      'After the basket slows, the blade moves toward the inside wall and shaves the filtered solids off the cloth.',
      ['Peeling blade', 'Knife arm', 'Actuator shaft'],
    ],
    [
      'Chute',
      3,
      'The chute catches the solids removed by the knife and guides them out through the front door.',
      ['Discharge chute', 'Inlet lip'],
    ],
    [
      'Filter basket',
      4,
      'The rotating basket supports a filter cloth. Liquid passes through the perforations while a layer of solids builds on the cloth.',
      ['Perforated basket', 'Filter cloth', 'Retaining rings'],
    ],
    [
      'Housing',
      5,
      'The stationary casing collects liquid passing through the basket and directs it toward the drain.',
      ['Process housing', 'Door seal', 'Rear wall'],
    ],
    [
      'Bearings',
      6,
      'The bearing cartridge supports the overhung basket and keeps its shaft aligned.',
      ['Bearing pair', 'Bearing cartridge', 'Seals'],
    ],
    [
      'Drive shaft',
      7,
      'The shaft transmits torque from the pulley to the basket hub. The drive changes speed between filtering and peeling.',
      ['Hub', 'Shaft', 'Belt pulley'],
    ],
  ],
  spans: [
    [3.71, 2.59],
    [4.68, 4.43],
    [3.66, 2.29],
    [3.53, 2.37],
    [4.25, 3.74],
    [5.1, 4.58],
    [2.31, 2.15],
    [3.52, 2.44],
  ],
  motionTitle: 'Peeling cycle',
  motionLabel: 'Peeling cycle',
  motionText:
    'The basket turns slowly during discharge. The knife moves out toward the filter cloth, removes the solids and retracts above the chute.',
  motionParts: ['Basket', 'Filter cake', 'Peeler knife', 'Chute'],
}
const pusher = {
  title: 'Inside a pusher',
  eyebrow: 'Continuous filtration',
  detail: 'Pusher centrifuge',
  initial: 3,
  build: buildPusher,
  markers: [
    [0, -2.662, 0.046, 0.13],
    [2, -0.922, 0.68, 0.899],
    [6, 1.38, 0.3, 0.755],
  ],
  stations: [
    [-1.715, -10.04, 0],
    [-0.518, -7.74, 1],
    [-0.462, -4.97, 2],
    [0.368, -2.354, 3],
    [-0.518, 0.094, 4],
    [1.244, 3.701, 5],
    [1.441, 6.471, 6],
    [2.222, 8.971, 7],
  ],
  parts: [
    [
      'Feed pipe',
      0,
      'The feed enters through a stationary pipe along the axis of the rotating basket.',
      ['Feed flange', 'Inlet tube'],
    ],
    [
      'Distributor',
      1,
      'The cone accelerates incoming slurry and spreads it around the inside of the screen.',
      ['Feed cone', 'Distribution slots'],
    ],
    [
      'Screen',
      2,
      'Fine slots allow liquid to escape while the screen holds back crystals and other coarse solids.',
      ['Slotted screen', 'Support hoops'],
    ],
    [
      'Pusher plate',
      3,
      'The plate moves back and forth inside the basket. Each forward stroke nudges the layer of solids toward the open end.',
      ['Pusher face', 'Wear ring', 'Hub'],
    ],
    [
      'Basket',
      4,
      'The basket spins continuously. Its open rim releases the solids pushed off the end of the screen.',
      ['Basket shell', 'Discharge rim', 'Backing ribs'],
    ],
    [
      'Push rod',
      5,
      'The rod passes through the hollow drive spindle and transfers the piston stroke to the plate.',
      ['Reciprocating rod', 'Coupling'],
    ],
    [
      'Drive spindle',
      6,
      'The hollow spindle carries the rotating basket and leaves a central passage for the push rod.',
      ['Hollow shaft', 'Main bearings', 'Drive flange'],
    ],
    [
      'Hydraulic drive',
      7,
      'Hydraulic pressure moves the piston in alternating directions, driving the repeated strokes of the pusher plate.',
      ['Cylinder', 'End cap', 'Piston'],
    ],
  ],
  spans: [
    [3.37, 1.48],
    [2.72, 2.21],
    [4.01, 3.28],
    [3.19, 2.92],
    [4.48, 3.89],
    [3.02, 1.4],
    [3.4, 2.59],
    [3.17, 2.56],
  ],
  motionTitle: 'Pusher stroke',
  motionLabel: 'Pusher stroke',
  motionText:
    'The basket keeps spinning while the rod advances and retracts the plate. Each forward stroke moves the retained solids closer to the open rim.',
  motionParts: ['Screen', 'Pusher plate', 'Push rod', 'Hydraulic drive'],
}

function buildPeeler({
  station,
  block,
  tube,
  bolts,
  sector,
  radial,
  bearing,
  T,
  steel,
  blue,
  black,
  mirror,
  graphite,
  titanium,
}) {
  const navy = 12
  station(0)
  const pipe = (l, r, ro, y, z) => {
    const o = { y, z, n: 48 }
    tube(l, r, ro * 0.716, ro, mirror, 0.011, o)
    tube(l + 0.073, l + 0.144, ro * 0.89, ro * 1.88, steel, 0.013, o)
    tube(l + 0.063, l + 0.082, ro * 1.24, ro * 1.78, blue, 0.007, o)
    tube(-1.579, -1.382, ro * 0.99, ro * 1.472, titanium, 0.012, o)
  }
  pipe(-2.094, 0.561, 0.139, 0.42, 0.614)
  pipe(-1.93, 0.708, 0.081, 0.742, 0.278)
  for (let j = 0; j < 7; j++) {
    const x = -0.962 + j * 0.246
    tube(x, x + 0.063, 0.073, 0.108, steel, 0.004, { n: 20, y: 0.742, z: 0.278 })
    block(x, x + 0.048, 0.801, 0.888, 0.247, 0.297, titanium)
  }
  station(1)
  // Circular clamped front door and a pair of deep inspection windows.
  tube(-1.473, -1.239, 0, 1.604, steel, 0.042)
  tube(-1.448, -1.307, 1.559, 1.681, navy, 0.018)
  tube(-1.51, -1.449, 1.353, 1.558, mirror, 0.015)
  tube(-1.488, -1.459, 1.181, 1.222, titanium, 0.007)
  tube(-1.247, -1.231, 1.379, 1.582, black, 0.006)
  function windowPort(y, z, r) {
    const o = { y, z, n: 64 }
    tube(-1.624, -1.465, 0.75 * r, r, steel, 0.018, o)
    tube(-1.638, -1.59, 0.674 * r, 0.809 * r, mirror, 0.009, o)
    tube(-1.62, -1.578, 0.62 * r, 0.705 * r, black, 0.007, o)
    tube(-1.599, -1.512, 0, 0.684 * r, navy, 0.008, o)
    radial(8, (a, u, v) =>
      tube(-1.644, -1.62, 0.003, 0.023, titanium, 0.005, {
        y: y + 0.89 * r * u,
        z: z + 0.89 * r * v,
        n: 8,
      }),
    )
  }
  windowPort(0.575, -0.316, 0.41)
  windowPort(-0.064, -0.893, 0.233)
  radial(
    12,
    (a, u, v) => {
      block(-1.577, -1.129, -0.078, 0.078, 1.473, 1.732, graphite, a)
      block(-1.59, -1.472, -0.067, 0.067, 1.387, 1.644, steel, a)
      tube(-1.684, -1.577, 0.018, 0.064, mirror, 0.011, {
        y: u * 1.529,
        z: v * 1.529,
        n: 6,
        faceted: true,
      })
    },
    0.142,
  )
  for (const y of [-0.556, 0.322]) {
    block(-1.499, -0.959, y, y + 0.266, -1.728, -1.48, steel)
    block(-1.544, -1.376, y + 0.053, y + 0.242, -1.775, -1.43, navy)
  }
  // The knife and angled cutting lip are attached to one sliding tool arm.
  station(2)
  tube(-1.852, 0.692, 0.026, 0.117, steel, 0.015, { y: 0.047, z: 0.564 })
  tube(-1.919, -1.487, 0.125, 0.244, navy, 0.018, { y: 0.047, z: 0.564 })
  for (const x of [-0.864, 0.537])
    block(x, x + 0.121, -0.088, 0.143, 0.49, 0.949, titanium)
  block(-0.954, 0.702, -0.132, 0.087, 0.813, 0.926, steel)
  block(-0.963, 0.711, -0.144, -0.08, 0.917, 0.984, mirror)
  block(-0.961, 0.711, -0.081, -0.028, 0.923, 0.969, blue)
  station(3)
  // Open-top discharge chute with a turned-down front lip.
  const chute = { from: Math.PI, to: T, n: 52, y: -0.187, z: -0.018 }
  tube(-2.107, 0.642, 0.391, 0.447, steel, 0.01, chute)
  tube(-2.117, -1.982, 0.436, 0.492, mirror, 0.012, chute)
  for (const z of [-0.465, 0.367])
    block(-2.118, 0.651, -0.209, -0.142, z, z + 0.087, titanium)
  block(-2.101, -1.51, -0.627, -0.19, -0.403, 0.384, graphite)
  block(-2.176, -2.094, -0.611, -0.162, -0.443, 0.415, steel)
  block(-2.18, -2.166, -0.553, -0.217, -0.371, 0.349, black)
  station(4)
  // A pierced cylinder over a fine filter liner.
  tube(-1.083, 0.701, 1.22, 1.279, 10, 0.009, { n: 168 })
  tube(-1.061, 0.686, 1.179, 1.211, 13, 0.006)
  tube(-0.933, 0.659, 1.039, 1.176, 17, 0.008)
  tube(-1.139, -1.011, 1.003, 1.335, mirror, 0.022)
  tube(-1.102, -1.05, 1.31, 1.348, blue)
  tube(0.656, 0.807, 0.345, 1.303, steel, 0.032)
  tube(0.715, 0.89, 0.239, 0.593, mirror, 0.022)
  bolts(-1.139, 1.111, 0.036, 24)
  for (let j = 0; j < 3; j++) {
    const x = -0.668 + j * 0.481
    tube(x, x + 0.039, 1.268, 1.296, titanium, 0.005)
  }
  station(5)
  sector(-1.22, 0.988, 1.429, 1.567, 1.178, T - 0.783, steel, 119)
  sector(-1.235, -1.099, 1.39, 1.687, 1.175, T - 0.789, navy)
  sector(-1.086, -1.022, 1.538, 1.615, 1.175, T - 0.789, blue)
  tube(0.917, 1.069, 0.491, 1.62, navy, 0.028)
  tube(0.911, 0.969, 1.49, 1.659, mirror)
  tube(0.85, 0.939, 1.53, 1.612, blue)
  bolts(0.91, 1.518, 0.051, 20)
  for (const x of [-1.136, 0.721]) {
    block(x, x + 0.183, -1.729, -1.112, -0.816, -0.57, navy)
    block(x, x + 0.183, -1.729, -1.112, 0.57, 0.816, navy)
    block(x - 0.152, x + 0.314, -1.805, -1.702, -0.955, 0.955, titanium)
  }
  station(6)
  tube(0.955, 1.758, 0.517, 0.677, navy, 0.024)
  for (const x of [0.951, 1.505]) bearing(x, 0.294, 0.527, 0.247)
  for (let j = 0; j < 6; j++)
    tube(1.175 + j * 0.062, 1.21 + j * 0.062, 0.64, 0.724, mirror, 0.005)
  tube(1.016, 1.096, 0.631, 0.887, steel)
  bolts(1.015, 0.795, 0.05, 12)
  station(7)
  tube(0.66, 2.793, 0.018, 0.285, mirror, 0.018)
  tube(1.836, 2.609, 0.268, 0.635, navy)
  for (let j = 0; j < 8; j++) {
    const x = 1.849 + j * 0.098
    tube(x, x + 0.063, 0.584, 0.719, steel, 0.012)
  }
  tube(2.569, 2.666, 0.267, 0.716, steel)
  bolts(2.667, 0.51, 0.053, 10, 1)
  tube(2.649, 2.742, 0.163, 0.354, mirror)
}

function buildPusher({
  station,
  tube,
  revolve,
  radial,
  sector,
  bolts,
  bearing,
  steel,
  mirror,
  graphite,
  blue,
  titanium,
}) {
  station(0)
  tube(-2.974, -0.501, 0.133, 0.183, mirror)
  tube(-2.934, -2.812, 0.153, 0.427, steel)
  tube(-2.736, -2.69, 0.175, 0.197, blue)
  bolts(-2.934, 0.346, 0.038, 8)
  station(1)
  revolve([
    [-0.997, 0.324, mirror],
    [-0.929, 0.333, steel],
    [-0.241, 0.809, mirror],
    [-0.174, 0.811, titanium],
    [-0.176, 0.744, steel],
    [-0.898, 0.273, steel],
    [-0.989, 0.274, mirror],
    [-0.997, 0.324],
  ])
  tube(-1.017, -0.913, 0.251, 0.37, steel)
  tube(-0.977, -0.936, 0.321, 0.388, blue)
  tube(-0.265, -0.202, 0.751, 0.861, mirror)
  radial(12, (a) => sector(-0.2, 0.073, 0.734, 0.803, a - 0.081, a + 0.081, steel, 6))
  station(2)
  tube(-1.702, 0.768, 1.101, 1.142, 11, 0.007, { n: 192 })
  tube(-1.713, -1.624, 1.074, 1.176, mirror)
  for (let j = 0; j < 7; j++) {
    const x = -1.474 + j * 0.352
    tube(x, x + 0.036, 1.128, 1.178, titanium, 0.004)
  }
  station(3)
  tube(0.121, 0.356, 0.134, 1.064, steel, 0.016)
  tube(0.09, 0.142, 0.422, 0.932, mirror, 0.009)
  tube(0.112, 0.31, 1.04, 1.088, blue)
  tube(0.046, 0.513, 0.143, 0.331, titanium)
  bolts(0.082, 0.625, 0.053, 12)
  tube(0.332, 0.635, 0.196, 0.498, steel, 0.018)
  station(4)
  // Backing cage with longitudinal support ribs and open screen windows.
  tube(-1.758, -1.548, 1.169, 1.401, steel, 0.024)
  tube(-1.679, -1.614, 1.392, 1.418, blue)
  bolts(-1.76, 1.292, 0.047, 20)
  radial(
    16,
    (a) => sector(-1.565, 0.817, 1.178, 1.291, a - 0.071, a + 0.071, steel, 6),
    0.02,
  )
  for (let j = 0; j < 3; j++) {
    const x = -1.009 + j * 0.596
    tube(x, x + 0.071, 1.185, 1.317, mirror, 0.015)
  }
  tube(0.756, 0.952, 0.401, 1.392, steel, 0.019)
  tube(0.699, 0.772, 1.166, 1.351, graphite)
  tube(0.851, 0.944, 1.353, 1.421, blue)
  bolts(0.952, 1.23, 0.05, 16, 1)
  station(5)
  tube(0.122, 2.406, 0.013, 0.141, mirror)
  tube(0.548, 0.736, 0.106, 0.198, titanium)
  tube(2.12, 2.348, 0.137, 0.243, mirror)
  station(6)
  tube(0.804, 2.167, 0.206, 0.396, steel)
  tube(0.944, 1.121, 0.347, 1.023, 12, 0.018)
  bolts(1.117, 0.898, 0.059, 14, 1)
  for (const x of [1.172, 1.637]) bearing(x, 0.401, 0.776, 0.291)
  tube(1.484, 1.626, 0.371, 0.729, blue)
  station(7)
  tube(1.972, 2.922, 0.459, 0.712, 12, 0.013)
  tube(1.925, 2.069, 0.237, 0.851, steel)
  tube(2.857, 3.026, 0.109, 0.831, steel, 0.022)
  tube(2.796, 2.855, 0.615, 0.78, blue)
  tube(2.964, 3.149, 0.074, 0.393, mirror)
  radial(10, (a, u, v) =>
    tube(2, 2.982, 0.012, 0.044, mirror, 0.004, { y: u * 0.759, z: v * 0.759, n: 16 }),
  )
  bolts(3.03, 0.733, 0.049, 10, 1)
}
function filterFrame(m, w, h, p, phone, top, r, selected) {
  const peel = m === peeler,
    center = ease(0.141, 0.413, p),
    expand = ease(0.33, 0.804, p)
  const yaw =
    mix(peel ? 0.887 : 0.785, 0.359, center) + 0.188 * Math.sin(Math.PI * center)
  const roll = mix(peel ? 0.12 : 0.267, phone ? -Math.PI / 2 : 0.018, center)
  const initial = phone
    ? r * (peel ? 0.12 : 0.113)
    : Math.min(w * (peel ? 0.094 : 0.09), h * (peel ? 0.184 : 0.186))
  const end = phone
    ? Math.min((h * 0.621) / (peel ? 25.3 : 22.12), w * 0.075)
    : Math.min((w * 0.898) / (peel ? 24.71 : 21.03), h * (peel ? 0.076 : 0.092))
  const f = {
    w,
    h,
    d: mix(19, 102, center),
    x: mix(
      phone ? w * 0.504 : w * 0.731,
      w * (phone ? 0.5 : peel ? 0.546 : 0.519),
      center,
    ),
    y: mix(phone ? top + r * 0.321 : h * 0.421, h * (phone ? 0.474 : 0.482), center),
    scale:
      1 /
      mix(1 / mix(initial, Math.min(initial * 1.08, h * 0.191), center), 1 / end, expand),
    view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
    parts: new Float32Array(32),
    offset: new Float32Array(16),
  }
  const phase = ease(0, 0.79, p),
    turn = phase * 2 * Math.PI
  m.stations.forEach(([home, open, g], i) => {
    const spin = (peel ? [4, 7] : [1, 2, 3, 4, 5, 6]).includes(i) ? turn * 2 : 0
    const dx = (open - home) * expand
    f.parts.set(
      [dx, Math.sin(spin), Math.cos(spin), p > 0.736 ? (g === selected ? 1 : -1) : 0],
      4 * i,
    )
  })
  if (peel) {
    f.offset[5] = 0.159 * Math.sin(phase * Math.PI * 4) ** 2 * (1 - expand)
  } else {
    const stroke = 0.278 * Math.sin(phase * Math.PI * 6) ** 2 * (1 - expand)
    for (const i of [1, 3, 5]) f.parts[4 * i] -= stroke
  }
  return f
}
peeler.buildFrame = (...args) => filterFrame(peeler, ...args)
pusher.buildFrame = (...args) => filterFrame(pusher, ...args)

const threePhase = {
  title: 'Three-phase separation',
  eyebrow: 'Liquid · liquid · solids',
  detail: 'Three-phase decanter',
  initial: 4,
  build: buildPhases,
  markers: [
    [1, -2.593, 0.53, 0.313],
    [5, -0.942, 0.053, 1.001],
    [6, 1.936, 0.114, 0.976],
  ],
  stations: [
    [-1.96, -12.62, 0],
    [-2.696, -9.33, 1],
    [-2.455, -7.41, 2],
    [0.37, -3.88, 3],
    [-0.463, 1.193, 4],
    [-0.47, 5.49, 5],
    [1.98, 9.28, 6],
    [3.041, 11.53, 7],
    [3.747, 13.53, 8],
  ],
  parts: [
    [
      'Feed tube',
      0,
      'The feed enters through a stationary tube and flows into the center of the rotating conveyor.',
      ['Inlet flange', 'Feed pipe'],
    ],
    [
      'Light outlet',
      1,
      'The lighter liquid forms the inner layer. It flows over the weir and leaves by gravity.',
      ['Overflow weir', 'Outlet ports'],
    ],
    [
      'Impeller',
      2,
      'A stationary impeller collects the denser liquid from a separate chamber and sends it out under pressure.',
      ['Heavy-liquid pickup', 'Discharge passage'],
    ],
    [
      'Conveyor',
      3,
      'The screw turns at a different speed from the bowl. Its flights move the solids toward the tapered end.',
      ['Conveyor hub', 'Spiral flights', 'Feed openings'],
    ],
    [
      'Three layers',
      4,
      'Solids collect at the wall. The denser liquid forms the blue middle layer and the lighter liquid forms the teal inner layer.',
      ['Light liquid', 'Heavy liquid', 'Solids'],
    ],
    [
      'Bowl',
      5,
      'The rotating bowl separates the incoming mixture into concentric layers according to density.',
      ['Bowl shell', 'End flanges'],
    ],
    [
      'Beach',
      6,
      'The conveyor pushes the solids up the sloping beach and out of the liquid before discharge.',
      ['Tapered shell', 'Wear surfaces'],
    ],
    [
      'Solids ports',
      7,
      'Solids leave through openings spaced around the narrow end of the bowl. The two liquids exit at the opposite end.',
      ['Discharge hub', 'Wear liners'],
    ],
    [
      'Drive',
      8,
      'The drive maintains the speed difference between the bowl and conveyor. That difference controls how quickly solids move.',
      ['Drive flange', 'Shaft', 'Coupling'],
    ],
  ],
  spans: [
    [4.98, 1.77],
    [3.37, 3.22],
    [2.7, 2.8],
    [6.31, 3.46],
    [5.2, 3.22],
    [4.6, 3.81],
    [3.66, 3.19],
    [2.55, 2.3],
    [2.41, 2.11],
  ],
  motionTitle: 'Three separate streams',
  motionLabel: 'Phase flow',
  motionText:
    'The light liquid flows over the weir, and the impeller draws off the heavier liquid. The spiral conveyor carries solids toward the narrow end.',
  motionParts: ['Light liquid', 'Heavy liquid', 'Solids'],
}
function buildPhases({
  station,
  tube,
  sector,
  revolve,
  radial,
  bolts,
  T,
  S,
  C,
  face,
  mirror,
  steel,
  blue,
  black,
  graphite,
  titanium,
}) {
  station(0)
  tube(-4.12, 0.191, 0.115, 0.174, mirror)
  tube(-4.091, -3.924, 0.137, 0.353, steel)
  bolts(-4.091, 0.277, 0.038, 8)
  tube(-3.828, -3.774, 0.171, 0.19, blue)
  station(1)
  // Open weir windows at the liquid end.
  tube(-2.788, -2.446, 0.481, 0.654, steel)
  tube(-2.814, -2.636, 0.73, 1.315, mirror)
  tube(-2.705, -2.639, 1.284, 1.339, blue)
  tube(-2.537, -2.419, 0.397, 1.275, titanium)
  tube(-2.82, -2.794, 0.793, 0.919, 16, 0.006)
  radial(10, (a) => {
    sector(-2.854, -2.813, 0.821, 1.084, a - 0.219, a + 0.219, black, 14)
    sector(-2.867, -2.856, 0.855, 0.999, a - 0.187, a + 0.187, 16, 12)
    sector(-2.891, -2.869, 0.761, 0.912, a - 0.24, a + 0.24, steel, 11)
  })
  bolts(-2.818, 1.205, 0.057, 20)
  tube(-3.091, -2.516, 0.287, 0.515, mirror)
  tube(-3.155, -3.044, 0.226, 0.416, titanium)
  tube(-3.151, -3.095, 0.414, 0.443, 16)
  bolts(-3.156, 0.341, 0.032, 8)
  station(2)
  tube(-3.412, -2.077, 0.181, 0.248, steel)
  tube(-3.315, -3.18, 0.221, 0.371, mirror)
  tube(-3.306, -3.232, 0.322, 0.384, 15)
  tube(-2.388, -2.314, 0.239, 1.047, mirror)
  tube(-2.185, -2.12, 0.222, 1.051, steel)
  radial(14, (a) => sector(-2.316, -2.183, 0.285, 1.04, a, a + 0.112, 15, 7))
  station(3)
  tube(-2.086, 2.968, 0.199, 0.319, steel)
  tube(-1.954, 2.61, 0.247, 0.436, mirror)
  radial(8, (a) => sector(-0.574, -0.224, 0.431, 0.447, a - 0.189, a + 0.189, black, 8))
  // The screw follows the taper of the solids end.
  const turn = (x) => (-T * x) / 0.758 + 0.444
  const flight = (x, r, s) => {
    const a = turn(x),
      radius = mix(0.413, 1.177 - Math.max(0, x - 1.153) * 0.344, r)
    return [x + s, S(a) * radius, C(a) * radius]
  }
  for (let k = 0; k < 624; k++) {
    const x = mix(-1.983, 2.679, k / 624),
      y = mix(-1.983, 2.679, (k + 1) / 624)
    for (const t of [-0.031, 0.031])
      face(flight(x, 0, t), flight(x, 1, t), flight(y, 1, t), flight(y, 0, t), steel, 1)
    face(
      flight(x, 1, -0.031),
      flight(x, 1, 0.031),
      flight(y, 1, 0.031),
      flight(y, 1, -0.031),
      mirror,
      1,
    )
  }
  station(4)
  // Offset section angles show the three layers in radial order at the cut face.
  for (const [inner, outer, start, end, m] of [
    [0.598, 0.819, 2.334, T - 1.074, 16],
    [0.82, 1.048, 1.945, T - 0.83, 15],
    [1.049, 1.188, 1.615, T - 0.593, 14],
  ]) {
    const opt = { from: start, to: end, n: 98 }
    revolve(
      [
        [-2.063, inner, m],
        [-2.063, outer, m],
        [1.136, outer, m],
        [1.136, inner, m],
        [-2.063, inner, m],
      ],
      m,
      opt,
    )
    for (const t of [start, end]) {
      const at = (x, r) => [x, r * S(t), r * C(t)]
      face(at(-2.063, inner), at(-2.063, outer), at(1.136, outer), at(1.136, inner), m, 1)
    }
  }
  station(5)
  sector(-2.131, 1.186, 1.195, 1.283, 2.444, T - 1.113, steel)
  tube(-2.142, -2.004, 1.163, 1.337, steel)
  tube(-2.011, -1.955, 1.17, 1.306, blue)
  tube(1.045, 1.185, 1.164, 1.329, mirror)
  bolts(-2.132, 1.259, 0.041, 20)
  station(6)
  revolve([
    [1.181, 1.299, mirror],
    [1.331, 1.299, steel],
    [2.716, 0.814, mirror],
    [2.842, 0.814, titanium],
    [2.842, 0.708, graphite],
    [1.33, 1.174, titanium],
    [1.181, 1.174, steel],
    [1.181, 1.299],
  ])
  tube(1.194, 1.29, 1.164, 1.335, blue)
  tube(1.294, 1.339, 1.261, 1.32, mirror)
  station(7)
  tube(2.81, 2.933, 0.307, 0.873, steel)
  tube(3.163, 3.285, 0.237, 0.87, steel)
  radial(10, (a) => sector(2.918, 3.181, 0.707, 0.853, a - 0.128, a + 0.128, titanium, 8))
  tube(3.242, 3.365, 0.26, 0.547, mirror)
  bolts(3.289, 0.743, 0.043, 12, 1)
  station(8)
  tube(2.976, 4.352, 0.042, 0.231, mirror)
  tube(3.369, 4.082, 0.17, 0.692, 12)
  tube(3.402, 3.511, 0.204, 0.78, steel)
  tube(3.887, 4.069, 0.238, 0.756, mirror)
  tube(3.747, 3.821, 0.634, 0.714, blue)
  bolts(3.39, 0.636, 0.048, 12)
  bolts(4.073, 0.594, 0.05, 12, 1)
}
threePhase.buildFrame = (w, h, p, phone, top, r, selected) => {
  const move = ease(0.14, 0.456, p),
    expand = ease(0.361, 0.8, p),
    turn = ease(0, 0.78, p) * Math.PI * 2
  const yaw = mix(0.588, 0.272, move),
    roll = mix(0.225, phone ? -Math.PI / 2 : 0.016, move)
  const initial = phone ? r * 0.114 : Math.min(w * 0.073, h * 0.181)
  const end = phone
    ? Math.min((h * 0.63) / 28.79, w * 0.101)
    : Math.min((w * 0.906) / 28.79, h * 0.108)
  const f = {
    w,
    h,
    d: mix(22, 125, move),
    x: mix(phone ? w * 0.507 : w * 0.719, w * (phone ? 0.5 : 0.528), move),
    y: mix(phone ? top + r * 0.325 : h * 0.44, h * (phone ? 0.47 : 0.48), move),
    scale:
      1 /
      mix(
        1 / mix(initial, phone ? h * 0.069 : Math.min(w * 0.103, h * 0.206), move),
        1 / end,
        expand,
      ),
    view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
    parts: new Float32Array(36),
    process: p * 2,
  }
  threePhase.stations.forEach(([home, open, g], k) => {
    const a = [0, 2, 4].includes(k) ? 0 : k === 3 ? turn * 2 : turn
    f.parts.set(
      [
        (open - home) * expand,
        Math.sin(a),
        Math.cos(a),
        p > 0.73 ? (g === selected ? 1 : -1) : 0,
      ],
      k * 4,
    )
  })
  return f
}

// Perforated horizontal filter basket, shown with the stationary casing removed.
const basket = {
  title: 'Inside a basket',
  eyebrow: 'Horizontal filtration',
  detail: 'Horizontal basket',
  initial: 3,
  build: buildBasket,
  buildFrame: basketFrame,
  markers: [
    [0, -2.69, 0.12, 0.17],
    [2, -0.6, 0.86, -0.84],
    [3, 0.26, 0.58, 1.247],
  ],
  anchors: [
    [0, 0.12, 0.17],
    [0, 0.97, 0.55],
    [0, -0.81, 0.73],
    [0, 0.84, 0.96],
    [0, -0.77, 0.42],
    null,
    [0, 0.36, 0.27],
    [0, -0.49, 0.29],
  ],
  stations: [
    [-1.64, -9.39, 0],
    [-1.56, -7.02, 1],
    [-0.37, -4.52, 2],
    [-0.38, -0.78, 3],
    [0.92, 1.948, 4],
    [1.86, 4.18, 5],
    [1.81, 6.65, 6],
    [2.66, 8.57, 7],
  ],
  parts: [
    [
      'Feed pipe',
      0,
      'A stationary inlet delivers slurry into the spinning basket. The slotted outlet spreads the feed along the wall.',
      ['Inlet flange', 'Feed pipe', 'Distribution slot'],
    ],
    [
      'Rim',
      1,
      'A bolted rim supports the open end of the basket and clamps the front edge of the filter cloth.',
      ['Retaining ring', 'Clamp bolts', 'Seal'],
    ],
    [
      'Filter cloth',
      2,
      'The woven liner holds back solids while liquid passes through. The retained layer of solids is called the filter cake.',
      ['Cloth sleeve', 'Edge bands'],
    ],
    [
      'Basket',
      3,
      'Liquid leaves through holes in the rotating drum. Reinforcing hoops support the perforated wall.',
      ['Perforated shell', 'Support hoops', 'End flanges'],
    ],
    [
      'Backplate',
      4,
      'The backplate connects the basket to the drive shaft through its central hub.',
      ['Backplate', 'Drive hub', 'Fasteners'],
    ],
    [
      'Spindle',
      5,
      'The stepped spindle carries the basket and transmits torque from the drive pulley.',
      ['Drive flange', 'Spindle', 'Pulley seat'],
    ],
    [
      'Bearings',
      6,
      'Two bearings support the spindle and keep the basket centered as its load changes.',
      ['Bearing pair', 'Spacer sleeve', 'Locknut'],
    ],
    [
      'Pulley',
      7,
      'A belt from the motor drives this grooved pulley to spin the spindle and basket.',
      ['Belt grooves', 'Bushing', 'End plate'],
    ],
  ],
  spans: [
    [3.75, 1.38],
    [3.86, 3.86],
    [4.46, 3.67],
    [4.98, 4.04],
    [3.9, 3.9],
    [3.2, 1.71],
    [2.48, 1.83],
    [2.34, 2.14],
  ],
  motionTitle: 'Basket filtration',
  motionLabel: 'Filtration',
  motionText:
    'Liquid passes through the cloth and out of the perforated drum. Solids collect on the liner, building a layer of filter cake during each batch.',
  motionParts: ['Filter cloth', 'Filter cake', 'Liquid out'],
}
function buildBasket({
  station,
  tube,
  revolve,
  bolts,
  bearing,
  radial,
  T,
  steel,
  blue,
  black,
  mirror,
  graphite,
  titanium,
}) {
  station(0)
  const pipe = { y: 0.12, z: 0.17, n: 52 }
  tube(-2.96, -1.14, 0.107, 0.147, mirror, 0.01, pipe)
  tube(-1.14, -0.32, 0.107, 0.147, mirror, 0.012, { ...pipe, from: -1.32, to: T - 1.82 })
  tube(-0.33, -0.27, 0, 0.153, titanium, 0.01, pipe)
  tube(-2.89, -2.75, 0.148, 0.311, steel, 0.016, pipe)
  tube(-2.73, -2.66, 0.147, 0.196, blue, 0.006, pipe)
  radial(8, (a, u, v) =>
    tube(-2.91, -2.88, 0, 0.026, black, 0.005, {
      n: 10,
      y: 0.12 + u * 0.25,
      z: 0.17 + v * 0.25,
    }),
  )
  station(1)
  revolve([
    [-1.674, 1.058],
    [-1.62, 1.018, mirror],
    [-1.512, 1.018],
    [-1.461, 1.27],
    [-1.461, 1.46],
    [-1.51, 1.5],
    [-1.646, 1.5, mirror],
    [-1.674, 1.464],
    [-1.674, 1.058],
  ])
  tube(-1.68, -1.674, 1.123, 1.163, blue, 0.004)
  tube(-1.68, -1.674, 1.209, 1.223, graphite, 0.002)
  tube(-1.64, -1.58, 1.499, 1.506, 12, 0.003)
  bolts(-1.675, 1.353, 0.064, 20)
  station(2)
  revolve(
    [
      [-1.49, 1.27],
      [0.733, 1.27],
      [0.733, 1.218],
      [-1.49, 1.218],
      [-1.49, 1.27],
    ],
    13,
  )
  for (const x of [-1.514, 0.673]) {
    tube(x, x + 0.075, 1.199, 1.279, blue, 0.01)
    tube(x + 0.02, x + 0.051, 1.277, 1.283, mirror, 0.002)
  }
  station(3)
  revolve(
    [
      [-1.452, 1.365],
      [0.764, 1.365],
    ],
    10,
    { n: 168 },
  )
  for (const x of [-1.463, 0.632]) tube(x, x + 0.132, 1.282, 1.477, steel, 0.021)
  for (const x of [-0.91, -0.203, 0.493]) {
    tube(x, x + 0.103, 1.34, 1.431, mirror, 0.01)
    tube(x + 0.024, x + 0.079, 1.43, 1.434, 12, 0.004)
  }
  station(4)
  revolve([
    [0.749, 0.24],
    [0.613, 0.296],
    [0.613, 0.499, mirror],
    [0.744, 0.622],
    [0.762, 1.46],
    [0.813, 1.498],
    [0.957, 1.498],
    [0.98, 1.46],
    [0.98, 1.203],
    [1.023, 0.75],
    [1.105, 0.48],
    [1.105, 0.241],
    [0.749, 0.24],
  ])
  bolts(0.755, 1.11, 0.057, 16)
  bolts(0.608, 0.397, 0.051, 8)
  tube(0.815, 0.89, 1.495, 1.502, blue, 0.006)
  station(5)
  tube(0.603, 2.931, 0, 0.235, mirror)
  tube(0.637, 1.144, 0.234, 0.27, steel)
  tube(1.096, 1.216, 0.24, 0.507, titanium)
  tube(1.216, 1.326, 0.234, 0.317, mirror)
  tube(2.276, 2.461, 0.232, 0.281, titanium)
  tube(2.909, 2.98, 0, 0.199, steel)
  station(6)
  bearing(1.33, 0.237, 0.574, 0.263)
  bearing(2.005, 0.237, 0.574, 0.263)
  tube(1.596, 2.004, 0.239, 0.319, mirror)
  tube(1.73, 1.86, 0.316, 0.324, blue)
  tube(2.272, 2.359, 0.27, 0.384, graphite, 0.01, { n: 8, faceted: true })
  station(7)
  tube(2.41, 2.915, 0.244, 0.599, 12, 0.032)
  for (let i = 0; i < 5; i++)
    tube(2.408 + i * 0.119, 2.45 + i * 0.119, 0.596, 0.79, titanium, 0.009)
  tube(2.9, 2.94, 0.241, 0.409, mirror)
  bolts(2.941, 0.323, 0.039, 6, 1)
  // The cake and filtrate are only drawn in the operating cutaway.
  station(0)
  revolve(
    [
      [-1.398, 1.217],
      [0.666, 1.217],
      [0.666, 0.965],
      [-1.398, 0.965],
      [-1.398, 1.217],
    ],
    18,
  )
  for (let k = 0; k < 16; k++) {
    const x = -1.32 + k * 0.124
    for (const sign of [-1, 1]) {
      revolve(
        [
          [x - 0.019, 0],
          [x, 0.028],
          [x + 0.026, 0],
        ],
        19,
        { y: sign * 1.382, z: 0, n: 10 },
      )
    }
  }
}
function basketFrame(w, h, p, phone, top, r, selected) {
  const center = ease(0.14, 0.432, p),
    expand = ease(0.33, 0.802, p),
    turn = ease(0.01, 0.796, p) * 4 * Math.PI
  const yaw = mix(0.817, 0.255, center) + 0.21 * Math.sin(Math.PI * center),
    roll = mix(0.25, phone ? -Math.PI / 2 : 0.01, center)
  const start = phone ? r * 0.114 : Math.min(w * 0.088, h * 0.189),
    end = phone
      ? Math.min(w * 0.074, (h * 0.62) / 20.7)
      : Math.min((w * 0.885) / 20.83, h * 0.093)
  const f = {
    w,
    h,
    d: mix(17, 86, center),
    x: mix(phone ? w * 0.493 : w * 0.723, w * 0.536, center),
    y: mix(phone ? top + r * 0.32 : h * 0.445, h * (phone ? 0.485 : 0.48), center),
    scale: 1 / mix(1 / start, 1 / end, expand),
    view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
    parts: new Float32Array(32),
  }
  basket.stations.forEach(([home, open, g], k) => {
    const spin = k === 0 || k === 6 ? 0 : turn
    f.parts.set(
      [
        (open - home) * expand,
        Math.sin(spin),
        Math.cos(spin),
        p > 0.734 ? (g === selected ? 1 : -1) : 0,
      ],
      k * 4,
    )
  })
  return f
}
function basketCycle(w, h, t) {
  const yaw = 0.177,
    roll = 0.044,
    parts = new Float32Array(32)
  basket.stations.forEach((_, i) => {
    const a = i === 0 || i === 6 ? 0 : t * Math.PI * 6
    parts.set([i > 4 ? 1000 : 0.815, Math.sin(a), Math.cos(a), 0], 4 * i)
  })
  return {
    w,
    h,
    x: w * 0.5,
    y: h * 0.5,
    d: 17,
    scale: Math.min(w / 5.11, h / 4.17),
    view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
    parts,
    mode: 4,
    process: t,
  }
}

const decanter = {
  stations: rotorStations,
  parts: rotorParts,
  initial: 5,
  title: 'Inside a decanter',
  eyebrow: 'Rotating assembly',
  detail: 'Decanter',
  markers: [
    [1, -3.42, 0.07, 0.433],
    [5, -1.65, 0.22, 0.913],
    [6, 0.43, 0.186, 0.84],
  ],
}
const models = [
  decanter,
  separator,
  planetary,
  threePhase,
  peeler,
  pusher,
  basket,
  verticalBasket,
]
const getMesh = (model) => (model.mesh ??= makeMachine(model))
function box(canvas, w, h) {
  const dpi = Math.min(devicePixelRatio || 1, 2, 2440 / w, 1720 / h)
  const width = Math.round(w * dpi),
    height = Math.round(h * dpi)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
}

export {
  models,
  getMesh,
  renderer,
  project,
  clamp,
  ease,
  mix,
  box,
  basketCycle,
  gearMotion,
  spreadDisc,
  decanter,
  planetary,
  separator,
  peeler,
  pusher,
  threePhase,
  basket,
  verticalBasket,
}

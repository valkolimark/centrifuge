export { prepare } from './prepare'
import {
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
} from './mechanics'
import { symbol, machines, slideNames } from './names'

// The client owns only the animated layer. Page links, headings, copy and the fallback are server-rendered.
/** @param {HTMLElement} root @param {string | null} [assembly] */
export function mountTour(root, assembly = null) {
  const abort = new AbortController(),
    signal = abort.signal
  const modal = root.querySelector('.cw-modal'),
    panelContents = {},
    state = { machine: 0 }
  let opener, resize
  // Standalone dialogs own their scroll position. Only the homepage owns the URL.
  const full = assembly === null
  const $ = (q) => root.querySelector(q),
    all = (q) => Array.from(root.querySelectorAll(q))
  const motion = () => !matchMedia('(prefers-reduced-motion:reduce)').matches
  const narrow = () => matchMedia('(max-width:700px)').matches
  const id = (i, n) => (Number.isInteger(i) && i >= 0 && i < n ? i : 0)
  const two = (i) => String(i + 1).padStart(2, '0')
  function fade(el, up = false) {
    if (motion()) {
      el.style.animation = 'none'
      void el.offsetWidth
      el.style.animation = (up ? 'cw-in' : 'cw-fade') + ' .38s ease-out'
    }
  }
  let model, mesh, axial, modules, drawModel, selectedPart, detailCanvas, detailDraw
  let trainMode = false,
    playing = false,
    trainTick = 0
  let seq = 0,
    lastProgress = -1,
    camAngle = 0
  const scrollRoot = full ? window : $('.cw-inside-scroll')
  const run = $('.cw-run'),
    heroArea = $('.cw-hero'),
    blueprint = $('.cw-blueprint--tour'),
    modelCanvas = $('.cw-model')
  const exploded = $('.cw-exploded'),
    leaders = $('.cw-leaders'),
    readout = $('.cw-readout'),
    callouts = $('.cw-callouts')
  const toggle = $('[data-toggle-assembly]')
  const intro = $('.cw-intro'),
    bar = $('.cw-hero-foot'),
    mobileOpen = $('.cw-open-mobile')
  function scrollPage(top, instant = false) {
    scrollRoot.scrollTo({ top, behavior: instant || !motion() ? 'instant' : 'smooth' })
  }
  let animation = 0
  function stopTravel() {
    cancelAnimationFrame(animation)
    animation = 0
  }
  function travelTo(amount) {
    const end = (run.offsetHeight - $('.cw-frame').offsetHeight) * amount
    if (full || !motion()) return scrollPage(end)
    stopTravel()
    // Animate only the viewer scroller. The user can interrupt it to scrub by hand.
    const start = scrollRoot.scrollTop
    const duration = Math.max(280, 1150 * Math.abs(lastProgress - amount))
    const began = performance.now()
    function tick(now) {
      const t = clamp((now - began) / duration)
      scrollPage(mix(start, end, ease(0, 1, t)), true)
      animation = t < 1 && motion() ? requestAnimationFrame(tick) : 0
      if (!animation) scrollPage(end, true)
    }
    animation = requestAnimationFrame(tick)
  }
  function queueTour() {
    if (!seq)
      seq = requestAnimationFrame(() => {
        seq = 0
        paintTour()
      })
  }
  function selectMachine(index) {
    const next = models[index]
    if (model === next) return
    model = next
    mesh = getMesh(model)
    modules = model.parts
    axial = model.stations
    $('.cw-tour-title h2').innerHTML = model.title + '<span>.</span>'
    $('.cw-tour-title .cw-eyebrow').textContent = model.eyebrow
    const viewer = $('[data-panel="train"]')
    viewer.hidden = model !== planetary && !model.motionTitle
    viewer.innerHTML =
      '<i>' +
      symbol(model === planetary ? 'gear' : 'right') +
      '</i>' +
      (model.motionLabel || 'Gear train')
    callouts.innerHTML = modules
      .map(
        ([name], i) =>
          '<button data-module="' +
          i +
          '" class="cw-label" aria-pressed="false">' +
          name +
          '</button>',
      )
      .join('')
    choosePart(model.initial)
  }
  function frameAt(w, h, p) {
    const phone = narrow(),
      r = full ? machine.offsetWidth : Math.min(w, h * 1.15),
      top = full ? machine.offsetTop : h * 0.49 - r * 0.335
    if (model.buildFrame) return model.buildFrame(w, h, p, phone, top, r, selectedPart)
    const swing = ease(0.152, 0.443, p),
      expand = ease(0.341, 0.792, p),
      turn = ease(0, 0.75, p),
      orient = ease(0.167, 0.476, p)
    const scaleStart = phone ? r * 0.205 : Math.min(w * 0.125, h * 0.297)
    const len = phone ? h * 0.625 : Math.min(w * 0.894, h * 2.38)
    const yaw = mix(0.85, 0.316, swing) + 0.07 * Math.sin(turn * Math.PI * 2)
    const roll = mix(0.39, phone ? -Math.PI / 2 : 0.027, orient)
    const spin = turn * Math.PI * 2.026,
      focus = mix(-1.48, 0, swing)
    const parts = new Float32Array(axial.length * 4)
    const f = {
      w,
      h,
      d: mix(13, 46, swing) + expand * 22,
      x: mix(phone ? w * 0.485 : w * 0.688, w * 0.5, swing),
      y: mix(phone ? top + r * 0.337 : h * 0.454, h * (phone ? 0.451 : 0.482), swing),
      scale: (mix(scaleStart, len / 8.82, swing) * 8.82) / mix(8.82, 23.05, expand),
      view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
      parts,
    }
    axial.forEach(([home, open, g], i) => {
      const angle = i === 0 ? 0 : spin * (i === 6 ? 1.065 : 1)
      parts.set(
        [
          (open - home) * expand - focus,
          Math.sin(angle),
          Math.cos(angle),
          p > 0.72 ? (g === selectedPart ? 1 : -1) : 0,
        ],
        4 * i,
      )
    })
    return f
  }
  function choosePart(i) {
    selectedPart = id(i, modules.length)
    const [name, , description] = modules[selectedPart]
    $('.cw-readout h3').innerHTML = '<span>' + two(selectedPart) + '</span>' + name
    $('.cw-readout p').textContent = description
    all('.cw-label').forEach((b, n) =>
      b.setAttribute('aria-pressed', String(selectedPart === n)),
    )
    if (lastProgress > 0.65) fade($('.cw-readout-copy'), true)
    queueTour()
  }
  function labels(f) {
    const w = f.w,
      h = f.h,
      phone = narrow(),
      svg = []
    const anchors = all('.cw-label')
    const px = [0.072, 0.152, 0.219, 0.294, 0.363, 0.479, 0.638, 0.79, 0.912]
    const py = [0.17, 0.239, 0.31, 0.372, 0.428, 0.492, 0.557, 0.626, 0.721]
    const mobileX = [0, 1, 0, 1, 0, 1, 0, 1, 0]
    for (let i = 0; i < modules.length; i++) {
      const part = modules[i][1],
        b = anchors[i]
      const [dx, dy, dz] = model.anchors?.[i] || [0, 0, 0]
      const [x, y] = project(f, part, axial[part][0] + dx, dy, dz)
      const above = i % 2 === 0
      const handsetY =
        model === decanter
          ? h * py[i]
          : mix(h * 0.181, h * 0.719, i / (modules.length - 1))
      const yt = phone
        ? handsetY
        : h * (above ? (model === decanter ? 0.295 : 0.272) : 0.693)
      const pad = Math.max(50, b.offsetWidth * 0.5 + w * 0.02)
      const xt = phone
        ? w * (mobileX[i] ? 0.81 : 0.19)
        : Math.min(w - pad, Math.max(pad, model === decanter ? w * px[i] : x))
      b.style.left = xt + 'px'
      b.style.top = yt + 'px'
      const offset = phone ? ((mobileX[i] ? -1 : 1) * b.offsetWidth) / 2 : 0
      const sx = xt + offset,
        sy = yt + (phone ? 0 : ((above ? 1 : -1) * b.offsetHeight) / 2)
      const path = phone
        ? 'M' + sx + ' ' + sy + ' L' + mix(sx, x, 0.48) + ' ' + sy + ' L' + x + ' ' + y
        : 'M' + sx + ' ' + sy + ' L' + sx + ' ' + mix(sy, y, 0.36) + ' L' + x + ' ' + y
      svg.push(
        '<g class="' +
          (i === selectedPart ? 'cw-lit' : '') +
          '"><path d="' +
          path +
          '"/><circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="' +
          (i === selectedPart ? 4 : 2.6) +
          '"/></g>',
      )
    }
    leaders.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
    leaders.innerHTML = svg.join('')
  }
  function alpha(el, v) {
    el.style.opacity = v
    el.inert = v < 0.57
    el.style.visibility = v < 0.002 ? 'hidden' : 'visible'
  }
  function paintTour() {
    if (signal.aborted || !mesh || !heroArea.offsetWidth) return
    const w = heroArea.clientWidth,
      h = heroArea.clientHeight
    const travel = run.offsetHeight - $('.cw-frame').offsetHeight
    const raw = clamp(
      (full ? window.scrollY : scrollRoot.scrollTop) / Math.max(1, travel),
    )
    if (raw === 1 && lastProgress === 1 && run.getBoundingClientRect().bottom < 0) return
    const p = motion() ? raw : raw < 0.31 ? 0 : 1
    if (p > 0.02 && $('.cw-pop')) clearSpot()
    lastProgress = p
    const show = ease(0.068, 0.19, p),
      info = ease(0.716, 0.79, p),
      gallery = 1 - ease(0.28, 0.355, p)
    if (full) {
      alpha(intro, 1 - show)
      alpha(bar, 1 - ease(0.29, 0.388, p))
      alpha($('.cw-pager'), gallery)
      alpha(spots, 1 - ease(0.024, 0.087, p))
      alpha(mobileOpen, gallery)
      intro.style.transform = 'translate3d(0,' + -26 * show + 'px,0)'
    } else {
      const title = raw >= 0.68 ? 'Reassemble' : 'Disassemble'
      if (toggle.textContent !== title) toggle.textContent = title
    }
    blueprint.style.setProperty('--open', ease(0.07, 0.62, p).toFixed(4))
    blueprint.style.setProperty('--spread', ease(0.02, 0.83, p).toFixed(4))
    const textAlpha = model === decanter ? info : ease(0.765, 0.836, p)
    alpha(exploded, model === planetary ? ease(0.557, 0.68, p) : ease(0.31, 0.415, p))
    alpha(leaders, textAlpha)
    alpha(callouts, textAlpha)
    alpha(readout, ease(0.63, 0.765, p))
    $('.cw-travel').style.transform = 'scaleX(' + clamp(raw / 0.79) + ')'
    const f = frameAt(w, h, p)
    if (!full) {
      // Start centered in the dialog instead of alongside the homepage introduction.
      const centered = ease(0.12, 0.47, p)
      f.x = mix(w * 0.5, f.x, centered)
      f.y = mix(h * 0.48, f.y, centered)
    }
    f.mesh = mesh
    box(modelCanvas, w, h)
    if (full && p < 0.089) {
      const points = model.markers
      all('.cw-dot').forEach((b, i) => {
        const [x, y] = project(f, ...points[i])
        b.style.left = ((x - machine.offsetLeft) / machine.offsetWidth) * 100 + '%'
        b.style.top = ((y - machine.offsetTop) / machine.offsetHeight) * 100 + '%'
      })
    }
    if (textAlpha > 0) labels(f)
    drawModel(f)
  }
  function initTour() {
    panelContents.parts = () =>
      '<div class="cw-eyebrow">' +
      model.detail +
      ' components</div><h2 id="cw-modal-title">Part detail</h2><div class="cw-zoom"></div><label class="cw-angle">Rotate view<input type="range" min="0" max="360" step="1" value="0" aria-label="Rotate component"></label><p class="cw-function"></p><ul class="cw-pieces"></ul><div class="cw-row cw-part-nav"><button class="cw-link" data-inspect-dir="-1"><i>' +
      symbol('left') +
      '</i>Previous</button><small></small><button class="cw-link" data-inspect-dir="1">Next <i>' +
      symbol('right') +
      '</i></button></div>'
    panelContents.train = () =>
      '<div class="cw-eyebrow">' +
      model.detail +
      '</div><h2>In motion</h2><div class="cw-zoom cw-drive"></div><div class="cw-angle"><button type="button">Play</button><input type="range" min="0" max="360" step="0.1" value="0" aria-label="Animation position"></div><p class="cw-function"></p><ul class="cw-pieces"></ul>'
    try {
      drawModel = renderer(modelCanvas, null)
      root.classList.add('cw-rendered')
      scrollRoot.addEventListener('scroll', queueTour, { passive: true, signal })
      window.addEventListener(
        'resize',
        () => {
          clearSpot()
          queueTour()
          drawInspect()
        },
        { signal },
      )
      resize = new ResizeObserver(queueTour)
      resize.observe(heroArea)
      resize.observe(root)
      document.fonts.ready.then(() => {
        if (!signal.aborted) queueTour()
      })
      modelCanvas.addEventListener(
        'webglcontextrestored',
        () => {
          drawModel = renderer(modelCanvas, mesh)
          queueTour()
        },
        { signal },
      )
      matchMedia('(prefers-reduced-motion: reduce)').addEventListener(
        'change',
        queueTour,
        { signal },
      )
    } catch (e) {
      mesh = null
      root.classList.add('cw-still')
      console.warn(e)
    }
  }
  function inspectPart(i, train = false) {
    stopDrive()
    trainMode = train
    if (!train) choosePart(i)
    const [name, , description, parts] = train
      ? [
          model.motionTitle || 'Gear train',
          null,
          model.motionText ||
            'The gold sun gear turns the three planets. With the outer ring held still, the carrier moves the planets around the sun.',
          model.motionParts || ['Sun gear', 'Planet gears', 'Ring gear', 'Carrier'],
        ]
      : modules[i]
    $('.cw-pieces').classList.toggle('cw-phases', train && model === threePhase)
    $('.cw-content h2').textContent = name
    $('.cw-function').textContent = description
    $('.cw-pieces').innerHTML = parts.map((p) => '<li>' + p + '</li>').join('')
    if (!train)
      $('.cw-part-nav small').textContent = two(i) + ' / ' + two(modules.length - 1)
    if (!detailCanvas) {
      detailCanvas = document.createElement('canvas')
      detailDraw = renderer(detailCanvas, mesh)
      let pointer
      detailCanvas.onpointerdown = (e) => {
        stopDrive()
        pointer = [e.clientX, camAngle]
        detailCanvas.setPointerCapture(e.pointerId)
      }
      detailCanvas.onpointermove = (e) => {
        if (!pointer) return
        camAngle = (((pointer[1] + (e.clientX - pointer[0]) * 0.91) % 360) + 360) % 360
        $('.cw-angle input').value = camAngle
        drawInspect()
      }
      detailCanvas.onlostpointercapture = () => (pointer = null)
      detailCanvas.addEventListener('webglcontextrestored', () => {
        detailDraw = renderer(detailCanvas, mesh)
        drawInspect()
      })
    }
    camAngle = 0
    $('.cw-zoom').append(detailCanvas)
    detailCanvas.setAttribute('aria-label', '3D detail of ' + name)
    const slider = $('.cw-angle input')
    slider.value = 0
    slider.oninput = () => {
      stopDrive()
      camAngle = +slider.value
      drawInspect()
    }
    if (train) {
      $('.cw-angle button').onclick = () => (playing ? stopDrive() : startDrive())
      if (motion()) startDrive()
    }
    drawInspect()
  }
  function startDrive() {
    const btn = $('.cw-angle button'),
      slider = $('.cw-angle input')
    playing = true
    btn.textContent = 'Pause'
    let last = performance.now()
    function tick(t) {
      if (!playing || !detailCanvas.isConnected) return
      if (t - last >= 30) {
        camAngle =
          (camAngle + Math.min(80, t - last) * (model === planetary ? 0.017 : 0.055)) %
          360
        last = t
        slider.value = camAngle
        drawInspect()
      }
      trainTick = requestAnimationFrame(tick)
    }
    trainTick = requestAnimationFrame(tick)
  }
  function stopDrive() {
    playing = false
    cancelAnimationFrame(trainTick)
    const button = $('.cw-angle button')
    if (button) button.textContent = 'Play'
  }
  function drawInspect() {
    if (!detailCanvas?.isConnected) return
    const w = detailCanvas.clientWidth,
      h = detailCanvas.clientHeight
    if (!w || !h) return
    box(detailCanvas, w, h)
    const i = selectedPart,
      parts = new Float32Array(axial.length * 4)
    if (trainMode && model.motionFrame) {
      detailDraw({ ...model.motionFrame(w, h, camAngle / 360), mesh })
      return
    }
    if (trainMode && model === basket) {
      detailDraw({ ...basketCycle(w, h, camAngle / 360), mesh })
      return
    }
    if (trainMode && model.motionTitle) {
      const t = camAngle / 360,
        theta = t * Math.PI * 2,
        phase = model === threePhase,
        peel = model === peeler
      const yaw = phase ? 0.265 : 0.103,
        roll = 0.063
      const frame = {
        w,
        h,
        x: w * 0.5,
        y: h * 0.496,
        d: 17,
        scale: Math.min(
          w / (phase ? 9.27 : peel ? 5.39 : 6.86),
          h / (peel ? 3.48 : 3.25),
        ),
        mode: phase ? 1 : peel ? 2 : 3,
        process: t,
        view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
        mesh,
        parts,
        offset: new Float32Array(2 * axial.length),
      }
      axial.forEach((_station, k) => {
        let dx = peel ? 0.604 : 0,
          angle = 0
        if (phase) {
          if (k === 3) angle = theta * 2
          if (k === 1 || k === 7 || k === 8) angle = theta
        } else if (peel) {
          if ([0, 1, 5, 6, 7].includes(k)) dx = 1000
          if (k === 4) angle = theta * 2
          if (k === 2) {
            angle = Math.PI / 2
            frame.offset[5] = 0.056
            frame.offset[4] = 0.186 * ease(0.09, 0.666, t) * (1 - ease(0.69, 0.902, t))
          }
        } else {
          if ([1, 2, 3, 4, 5, 6].includes(k)) angle = theta * 2
          if ([1, 3, 5].includes(k)) dx = -0.47 * Math.sin(theta) ** 2
        }
        parts.set(
          [
            dx,
            Math.sin(angle),
            Math.cos(angle),
            (peel && k === 2) || (model === pusher && k === 3) ? 1 : 0,
          ],
          k * 4,
        )
      })
      detailDraw(frame)
      return
    }
    if (model !== decanter) {
      const a = (camAngle * Math.PI) / 180
      const gear = model === planetary
      const yaw =
          model === verticalBasket
            ? 0.32 + 0.24 * Math.sin(a)
            : trainMode
              ? 1.122
              : (gear ? 1 : model === separator && i === 4 ? 0.237 : 0.55) + a,
        roll = model === separator || model === verticalBasket ? -Math.PI / 2 : 0.115
      const [width, height] = trainMode ? [2.97, 2.84] : model.spans[i]
      const frame = {
        w,
        h,
        x: w * 0.5,
        y: h * 0.5,
        d: 14,
        scale: Math.min(w / width, h / height),
        view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
        mesh,
        parts,
      }
      axial.forEach(([x, , group], k) => {
        let dx = -x
        if (model === separator && i === 2) dx = k === 2 ? 0.915 : -0.297
        if (model === separator && i === 4) dx = spreadDisc(k - 5) - x
        if (trainMode) dx = 0
        const show = trainMode ? k >= 3 && k <= 8 : i === group
        parts.set(
          [
            show ? dx : 1000,
            model === verticalBasket ? Math.sin(a) : 0,
            model === verticalBasket ? Math.cos(a) : 1,
            0,
          ],
          k * 4,
        )
      })
      if (gear) gearMotion(frame, 0, trainMode ? a : 0, trainMode ? 0 : 0.055)
      detailDraw(frame)
      return
    }
    const yaw = (i === 8 ? 0.79 : 0.52) + (camAngle * Math.PI) / 180,
      roll = 0.21
    const span = [3.88, 1.65, 4.4, 2.64, 3.1, 5.36, 4.53, 3.3, 5.8][i]
    const offsets = {
      2: -1.54,
      4: -0.53,
      8: 0.53,
      10: 1.54,
      11: -1.01,
      12: -2.02,
      13: 1.98,
      14: 0.03,
    }
    axial.forEach(([x, , group], k) => {
      const center = i === 8 || i === 2 ? offsets[k] || 0 : 0
      parts.set(
        [(group === i ? center : 1000) - x, Math.sin(-0.025), Math.cos(-0.025), 0],
        k * 4,
      )
    })
    const scale = Math.min(
      w / span,
      h / [1.65, 1.36, 2.08, 2.1, 3.21, 3.39, 3.56, 3.03, 3.07][i],
    )
    detailDraw({
      w,
      h,
      x: w * 0.5,
      y: h * 0.5,
      scale,
      d: 11,
      view: [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)],
      parts,
      mesh,
    })
  }
  function closeInspection() {
    stopDrive()
    if (detailCanvas) detailCanvas.remove()
  }
  const machine = $('.cw-machine'),
    spots = $('.cw-spots')
  const machinePicker = $('.cw-caption select')
  if (full) {
    machinePicker.innerHTML = machines
      .map(
        ([, name], k) =>
          '<option value="' + k + '">' + two(k) + ' · ' + name + '</option>',
      )
      .join('')
    machinePicker.onchange = () => changeSlide(+machinePicker.value - state.machine)
  }
  function clearSpot() {
    $('.cw-pop')?.remove()
    all('.cw-dot').forEach((b) => b.setAttribute('aria-expanded', 'false'))
  }
  function showSpot(button) {
    const was = button.getAttribute('aria-expanded') === 'true'
    clearSpot()
    if (was) return
    button.setAttribute('aria-expanded', 'true')
    const [, , title, detail] = machines[state.machine][2][Number(button.dataset.part)]
    const x = parseFloat(button.style.left),
      y = parseFloat(button.style.top)
    const bubble = document.createElement('div')
    bubble.className = 'cw-pop'
    bubble.setAttribute('role', 'status')
    bubble.innerHTML = '<strong>' + title + '</strong><p>' + detail + '</p>'
    spots.append(bubble)
    const rect = machine.getBoundingClientRect(),
      h = bubble.offsetHeight,
      w = bubble.offsetWidth
    const right = root.getBoundingClientRect().right - rect.left
    const left = Math.max(8, Math.min(right - w - 16, (x * rect.width) / 100 - w * 0.46))
    bubble.style.left = left + 'px'
    const cy = (y * rect.height) / 100,
      gap = button.offsetWidth / 2 + 5
    const limit = $('.cw-pager').getBoundingClientRect().top - rect.top - 10
    const showAbove = cy > h + gap || cy + gap + h > limit
    bubble.style.top = (showAbove ? cy - h - gap : cy + gap) + 'px'
    fade(bubble, true)
  }
  function equipment(num, animate = true) {
    state.machine = id(num, machines.length)
    const [, name, parts] = machines[state.machine]

    machine.dataset.slideIndex = state.machine
    $('.cw-hero').dataset.machine = state.machine
    modelCanvas.setAttribute('aria-label', name + ' assembly')
    mobileOpen.setAttribute('aria-label', 'Take the ' + name.toLowerCase() + ' apart')
    if (drawModel) selectMachine(state.machine)
    $('.cw-caption strong').textContent = two(state.machine)
    machinePicker.value = state.machine
    $('.cw-caption b').textContent = name
    spots.innerHTML = parts
      .map(
        ([x, y, title], i) =>
          '<button class="cw-dot" style="left:' +
          x +
          '%;top:' +
          y +
          '%;--delay:' +
          i * 0.7 +
          's" aria-label="' +
          title +
          '" aria-expanded="false" data-part="' +
          i +
          '"><i>' +
          symbol('plus') +
          '</i></button>',
      )
      .join('')
    if (animate) {
      fade(modelCanvas)
      fade(spots)
      fade($('.cw-caption'), true)
    }
    queueTour()
  }
  function changeSlide(dir) {
    scrollPage(0, true)
    equipment((state.machine + dir + machines.length) % machines.length)
    if (full) {
      try {
        history.replaceState(history.state, '', '#' + slideNames[state.machine])
      } catch {}
    }
  }
  let drag = null
  machine?.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.target.closest('button,.cw-pop')) drag = [e.clientX, e.clientY]
    },
    { signal },
  )
  machine?.addEventListener(
    'pointerup',
    (e) => {
      if (!drag) return
      const dx = e.clientX - drag[0],
        dy = e.clientY - drag[1]
      drag = null
      if (Math.abs(dx) > 44 && Math.abs(dx) > 2 * Math.abs(dy))
        changeSlide(dx < 0 ? 1 : -1)
    },
    { signal },
  )
  machine?.addEventListener('pointercancel', () => (drag = null), { signal })

  function openPanel(which, source) {
    opener = source
    const content = $('.cw-content')
    content.innerHTML = panelContents[which]()
    content.querySelector('h2').id = 'cw-modal-title'
    modal.showModal()
    $('.cw-close').focus({ preventScroll: true })
    inspectPart(selectedPart, which === 'train')
  }
  modal.addEventListener(
    'close',
    () => {
      closeInspection()
      $('.cw-content').replaceChildren()
      opener?.focus({ preventScroll: true })
    },
    { signal },
  )
  root.addEventListener(
    'click',
    (e) => {
      if (!e.target.closest('.cw-spots')) clearSpot()
      const b = e.target.closest('button')
      if (e.target === modal || b?.matches('.cw-close')) {
        modal.close()
        return
      }
      if (!b) return
      const d = b.dataset
      if (d.panel) openPanel(d.panel, b)
      if (d.toggleAssembly !== undefined) travelTo(lastProgress >= 0.68 ? 0 : 1)
      if (d.explode !== undefined) travelTo(0.88)
      if (d.assemble !== undefined) travelTo(0)
      if (d.module !== undefined) choosePart(+d.module)
      if (d.inspectDir)
        inspectPart(
          (selectedPart + Number(d.inspectDir) + modules.length) % modules.length,
        )
      if (d.slide) changeSlide(+d.slide)
      if (d.part) showSpot(b)
    },
    { signal },
  )
  root.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') clearSpot()
      if (
        e.target.closest('.cw-pager') &&
        e.target !== machinePicker &&
        ['ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        e.preventDefault()
        changeSlide(e.key === 'ArrowRight' ? 1 : -1)
      }
    },
    { signal },
  )
  function openHash() {
    const [hash, action] = location.hash.slice(1).split('/')
    equipment(slideNames.indexOf(hash), false)
    if (action === 'inside')
      requestAnimationFrame(() => {
        if (!signal.aborted) travelTo(0.88)
      })
  }
  initTour()
  if (drawModel && full) {
    openHash()
    window.addEventListener('hashchange', openHash, { signal })
  } else if (drawModel) {
    selectMachine(slideNames.indexOf(assembly))
    paintTour()
    for (const event of ['wheel', 'touchstart', 'keydown']) {
      root.addEventListener(event, stopTravel, { signal, passive: true })
    }
    travelTo(1)
  }
  return () => {
    abort.abort()
    resize?.disconnect()
    stopTravel()
    closeInspection()
    cancelAnimationFrame(seq)
    if (machinePicker) machinePicker.onchange = null
    root.classList.remove('cw-rendered')
  }
}

// Gus's body: a tiny spring-and-gravity simulation that drives one element's transform every
// frame, so every move eases, overshoots and settles like something with weight.
//
// - Idle: he breathes, looks around, shuffles, stretches and hops (a crouch before take-off,
//   a stretch in the air, a splat and a jelly wobble on landing).
// - He leans toward wherever you touch or point on the page.
// - Drag him: he follows the finger on a rubber band, leans into the motion and stretches;
//   let go and he springs back, or flies if flung upward, then lands with a bounce.
// - Tap him: a startled leap with a spinning wobble (the caller swaps his pose).
//
// Units: pixels for position, degrees for rotation, and `squash` where 0 is rest, > 0 is wide
// and flat, < 0 is tall and thin. It writes only style.transform and two CSS variables (for
// the ground shadow), never React state, so it costs no re-renders.

interface Spring {
  v: number
  vel: number
  target: number
  k: number // stiffness
  c: number // damping (below 2√k it overshoots: the bounce)
}

const spring = (k: number, c: number): Spring => ({ v: 0, vel: 0, target: 0, k, c })

function step(s: Spring, dt: number) {
  s.vel += (-s.k * (s.v - s.target) - s.c * s.vel) * dt
  s.v += s.vel * dt
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const side = () => (Math.random() < 0.5 ? -1 : 1)
// Follows the finger fully at first, then resists more the further you pull (never past max).
const rubber = (d: number, max: number) => (max * d) / (max + Math.abs(d))

const DRAG_START_PX = 6
const SUBSTEPS = 4
// Loose springs at rest, so he wobbles; stiff ones while held, so he tracks the finger.
const LOOSE_X = { k: 140, c: 8 }
const LOOSE_Y = { k: 220, c: 13 }
const HELD = { k: 650, c: 40 }

export interface GusBody {
  poke(): void
  destroy(): void
}

export function createGusBody(
  wrap: HTMLElement,
  body: HTMLElement,
  opts: { interactive: boolean; onPoke: () => void; onDrag: (held: boolean) => void },
): GusBody {
  const x = spring(LOOSE_X.k, LOOSE_X.c)
  const y = spring(LOOSE_Y.k, LOOSE_Y.c)
  const rot = spring(110, 7)
  const squash = spring(320, 8) // very bouncy: the jelly wobble
  let airborne = false
  let raf = 0
  let visible = true
  let lastFrame = performance.now()
  let nextIdle = lastFrame + rand(700, 2000)
  const breathPhase = Math.random() * Math.PI * 2
  const timers = new Set<number>()
  const later = (ms: number, fn: () => void) => {
    const t = window.setTimeout(() => {
      timers.delete(t)
      fn()
    }, ms)
    timers.add(t)
  }
  const h = () => body.offsetHeight || 120
  // Gravity scaled to his size, so a small Gus and a big Gus hop alike.
  const gravity = () => h() * 22

  // What the idle routine wants (added to the lean toward the pointer).
  let idleX = 0
  let idleRot = 0
  let look = 0
  let lookUntil = 0
  let drag: {
    id: number
    ox: number
    oy: number
    lx: number
    ly: number
    lt: number
    vx: number
    vy: number
    moved: boolean
  } | null = null

  function hop(height = rand(0.08, 0.16), spin = 0) {
    if (airborne || drag) return
    squash.target = 0.13 // crouch first
    later(110, () => {
      if (drag) return
      squash.target = 0
      squash.vel -= 3.5 // stretch on take-off
      airborne = true
      y.vel = -Math.sqrt(2 * gravity() * height * h())
      rot.vel += spin
    })
  }

  function idle(now: number) {
    if (drag || airborne || now < nextIdle) return
    const r = Math.random()
    if (r < 0.28) hop()
    else if (r < 0.38) {
      hop(0.07) // a double hop
      later(620, () => hop(0.11))
    } else if (r < 0.62) {
      idleRot = rand(5, 9) * side() // looks around
      later(rand(700, 1400), () => (idleRot = 0))
    } else if (r < 0.8) {
      idleX = h() * rand(0.04, 0.08) * side() // shuffles over and back
      idleRot = Math.sign(idleX) * 3
      later(480, () => {
        idleX = 0
        idleRot = 0
      })
    } else {
      squash.target = -0.07 // a big stretch
      later(550, () => (squash.target = 0))
    }
    nextIdle = now + rand(1700, 4000)
  }

  function physics(dt: number) {
    step(x, dt)
    step(rot, dt)
    step(squash, dt)
    if (!airborne) return step(y, dt)
    y.vel += gravity() * dt
    y.v += y.vel * dt
    if (y.v < 0) return
    // Landing: a splat in proportion to the fall, and a small bounce after a big one.
    y.v = 0
    squash.vel += clamp(y.vel / h(), 0, 14) * 1.1
    const bounce = y.vel * 0.3
    if (bounce > h() * 1.2) y.vel = -bounce
    else {
      y.vel = 0
      airborne = false
    }
  }

  function frame(now: number) {
    const dt = Math.min(1 / 30, (now - lastFrame) / 1000)
    lastFrame = now
    idle(now)
    if (now > lookUntil) look = 0
    if (!drag) {
      x.target = idleX
      rot.target = idleRot + look
    }
    for (let i = 0; i < SUBSTEPS; i++) physics(dt / SUBSTEPS)

    // Breathing rides on top of the squash spring.
    const breath = 0.012 * Math.sin((now / 3200) * Math.PI * 2 + breathPhase)
    const s = clamp(squash.v + breath, -0.35, 0.35)
    body.style.transform =
      `translate(${x.v.toFixed(2)}px, ${y.v.toFixed(2)}px) rotate(${rot.v.toFixed(2)}deg) ` +
      `scale(${(1 + s).toFixed(4)}, ${(1 - s).toFixed(4)})`
    wrap.style.setProperty('--gus-x', `${x.v.toFixed(1)}px`)
    wrap.style.setProperty('--gus-air', clamp(-y.v / (h() * 0.6), 0, 1).toFixed(3))
    raf = requestAnimationFrame(frame)
  }

  const run = () => {
    if (raf || !visible || document.hidden) return
    lastFrame = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const halt = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const onVisibility = () => (document.hidden ? halt() : run())
  // Off screen (scrolled away): no frames at all.
  const io = typeof IntersectionObserver === 'undefined'
    ? null
    : new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        if (visible) run()
        else halt()
      })
  io?.observe(wrap)

  // Lean toward any touch or pointer on the page, not only on Gus.
  const onLook = (e: PointerEvent) => {
    if (drag) return
    const r = wrap.getBoundingClientRect()
    look = clamp((e.clientX - (r.left + r.width / 2)) / 220, -1, 1) * 9
    lookUntil = performance.now() + 1500
  }

  const onDown = (e: PointerEvent) => {
    if (drag || e.button > 0) return
    e.stopPropagation()
    body.setPointerCapture(e.pointerId)
    const t = performance.now()
    drag = { id: e.pointerId, ox: e.clientX, oy: e.clientY, lx: e.clientX, ly: e.clientY, lt: t, vx: 0, vy: 0, moved: false }
    squash.target = 0.07 // grabbed: a little squeeze
  }
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const now = performance.now()
    const ddt = Math.max(4, now - drag.lt) / 1000
    // Smoothed finger speed: for leaning now, and for the throw on release.
    drag.vx = drag.vx * 0.5 + ((e.clientX - drag.lx) / ddt) * 0.5
    drag.vy = drag.vy * 0.5 + ((e.clientY - drag.ly) / ddt) * 0.5
    drag.lx = e.clientX
    drag.ly = e.clientY
    drag.lt = now
    const dx = e.clientX - drag.ox
    const dy = e.clientY - drag.oy
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < DRAG_START_PX) return
      drag.moved = true
      airborne = false
      Object.assign(x, HELD)
      Object.assign(y, HELD)
      opts.onDrag(true)
    }
    const max = h() * 0.9
    x.target = rubber(dx, max)
    y.target = rubber(Math.min(dy, h() * 0.12), max)
    rot.target = clamp(drag.vx * 0.014, -24, 24) + clamp(dx / h(), -1, 1) * 6
    squash.target = clamp((y.target / h()) * 0.45, -0.24, 0.08) // lifted: tall and thin
  }
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    drag = null
    Object.assign(x, LOOSE_X)
    Object.assign(y, LOOSE_Y)
    x.target = y.target = 0
    squash.target = 0
    if (!d.moved) {
      poke()
      opts.onPoke()
      return
    }
    opts.onDrag(false)
    // Let go: thrown by the last finger speed (if the finger was still moving), then gravity
    // and the springs bring him home with a wobble.
    const fresh = performance.now() - d.lt < 90
    x.vel = fresh ? clamp(d.vx, -2400, 2400) * 0.5 : 0
    rot.vel += x.vel * 0.06
    const up = fresh ? Math.max(-Math.sqrt(2 * gravity() * h() * 2.2), Math.min(0, d.vy * 0.8)) : 0
    if (y.v < 0 || up < 0) {
      airborne = true
      y.vel = up
    }
    squash.vel -= 3
  }
  // Swallow the click that follows a press on Gus, so the phrase card behind stays open.
  const onClick = (e: MouseEvent) => e.stopPropagation()

  function poke() {
    nextIdle = performance.now() + 2500
    if (airborne) {
      rot.vel += 300 * side()
      return
    }
    hop(0.34, 380 * side())
  }

  if (opts.interactive) {
    body.addEventListener('pointerdown', onDown)
    body.addEventListener('pointermove', onMove)
    body.addEventListener('pointerup', onUp)
    body.addEventListener('pointercancel', onUp)
    body.addEventListener('click', onClick)
  }
  window.addEventListener('pointerdown', onLook, { passive: true })
  window.addEventListener('pointermove', onLook, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  run()

  return {
    poke,
    destroy() {
      halt()
      io?.disconnect()
      timers.forEach((t) => window.clearTimeout(t))
      body.removeEventListener('pointerdown', onDown)
      body.removeEventListener('pointermove', onMove)
      body.removeEventListener('pointerup', onUp)
      body.removeEventListener('pointercancel', onUp)
      body.removeEventListener('click', onClick)
      window.removeEventListener('pointerdown', onLook)
      window.removeEventListener('pointermove', onLook)
      document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}

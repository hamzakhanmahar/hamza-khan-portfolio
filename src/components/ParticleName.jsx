import { useEffect, useRef } from 'react'
import { cssVar, subscribe } from '../theme/theme.js'
import { prefersReducedMotion } from '../utils/scroll.js'
import { gsap } from '../motion/gsap.js'

/**
 * Dot-matrix wordmark. The text is laid out by the browser (transparent, so the footer keeps its
 * exact proportions), then sampled on a regular lattice into thousands of dots drawn on a canvas.
 *
 * Click / tap / Enter sends a ring-shaped wave out from the pointer: dots in front of the ring are
 * pulled back and dots behind it pushed forward, so they bunch into a bright curved crest, twist
 * slightly along it and ripple in its wake. Each dot is held by an underdamped spring, so the
 * letters reform exactly once the wave dies out.
 *
 * Performance: typed arrays, three batched fills per frame, and the rAF loop only runs while
 * something is moving (idle = no frames). Reduced motion → static dots and a brightness pulse.
 */

const MAX_DOTS = 18000
const MAX_WAVES = 3
const SPRING = 150
const DAMPING = 14 // ζ ≈ 0.57 — a soft overshoot, never a wobble
const STAGGER = 0.55 // scroll reveal: how far the last letter lags the first

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (v) => {
  v = clamp01(v)
  return v * v * (3 - 2 * v)
}
const luminance = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return 0
  const n = parseInt(m[1], 16)
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
}

export default function ParticleName({ text, className }) {
  const boxRef = useRef(null)
  const canvasRef = useRef(null)
  const api = useRef({ trigger: () => {} })

  useEffect(() => {
    const canvas = canvasRef.current
    const box = boxRef.current
    if (!canvas || !box) return
    const ctx = canvas.getContext('2d')
    const reduce = prefersReducedMotion()
    const label = text.toUpperCase()

    // geometry (CSS px, canvas space)
    let W = 0
    let H = 0
    let dpr = 1
    let bx = 0 // text box position inside the canvas
    let by = 0
    let bw = 0
    let bh = 0
    let fs = 100
    let dot = 2
    let amp = 30

    // particles
    let n = 0
    let hx, hy, px, py, vx, vy, key, bucket

    let grid = null // pre-rendered faint background lattice
    const colors = { base: '#000', hot: '#000', grid: '#888' }
    const waves = []
    const reveal = { p: reduce ? 1 : 0 }
    let pulse = 0
    let raf = 0
    let last = 0
    let onScreen = true
    let dead = false

    const readColors = () => {
      const dark = luminance(cssVar(canvas, '--bg')) < 0.5
      colors.base = cssVar(canvas, dark ? '--accent-ink' : '--accent')
      colors.hot = cssVar(canvas, dark ? '--fg' : '--accent-hover')
      colors.grid = cssVar(canvas, '--muted')
      colors.dark = dark
    }

    const buildGrid = (step) => {
      grid = document.createElement('canvas')
      grid.width = canvas.width
      grid.height = canvas.height
      const g = grid.getContext('2d')
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.fillStyle = colors.grid
      const gap = step * 7
      const padX = fs * 0.25
      const x0 = bx - padX
      const x1 = bx + bw + padX
      const y0 = by - bh * 0.3
      const y1 = by + bh * 1.3
      const s = Math.max(1, dot * 0.7)
      const peak = colors.dark ? 0.16 : 0.22
      for (let y = Math.ceil(y0 / gap) * gap; y <= y1; y += gap) {
        const fy = smooth((y - y0) / (bh * 0.35)) * smooth((y1 - y) / (bh * 0.35))
        for (let x = Math.ceil(x0 / gap) * gap; x <= x1; x += gap) {
          const fx = smooth((x - x0) / (fs * 0.8)) * smooth((x1 - x) / (fs * 0.8))
          const a = peak * fx * fy
          if (a < 0.01) continue
          g.globalAlpha = a
          g.fillRect(x - s / 2, y - s / 2, s, s)
        }
      }
    }

    const build = () => {
      const cr = canvas.getBoundingClientRect()
      const br = box.getBoundingClientRect()
      if (!cr.width || !br.width) return false
      W = cr.width
      H = cr.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      bx = br.left - cr.left
      by = br.top - cr.top
      bw = br.width
      bh = br.height

      const cs = getComputedStyle(box)
      fs = parseFloat(cs.fontSize) || 100
      amp = fs * 0.3
      let lh = parseFloat(cs.lineHeight)
      if (!lh) lh = fs * 0.8
      else if (lh < 5) lh *= fs

      // render the text exactly where the browser put it
      const off = document.createElement('canvas')
      off.width = Math.ceil(W)
      off.height = Math.ceil(H)
      const o = off.getContext('2d', { willReadFrequently: true })
      o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing
      o.textAlign = 'left'
      o.textBaseline = 'alphabetic'
      const m = o.measureText(label)
      const asc = m.fontBoundingBoxAscent ?? fs * 0.9
      const desc = m.fontBoundingBoxDescent ?? fs * 0.25
      const left = bx + (bw - m.width) / 2
      const baseline = by + (lh - (asc + desc)) / 2 + asc
      o.fillStyle = '#000'
      o.fillText(label, left, baseline)

      // letter boundaries → per-dot stagger key for the scroll reveal
      const chars = [...label]
      const edges = []
      const letterOf = []
      let letters = 0
      chars.forEach((c, i) => {
        edges.push(left + o.measureText(chars.slice(0, i + 1).join('')).width)
        letterOf.push(c.trim() ? letters++ : Math.max(0, letters - 1))
      })

      const sx = Math.max(0, Math.floor(bx - fs * 0.1))
      const sy = Math.max(0, Math.floor(by - fs * 0.25))
      const dw = Math.min(off.width - sx, Math.ceil(bw + fs * 0.2))
      const sh = Math.min(off.height - sy, Math.ceil(bh + fs * 0.5))
      if (dw <= 0 || sh <= 0) return false
      const data = o.getImageData(sx, sy, dw, sh).data

      let step = Math.min(6, Math.max(2, Math.round(fs / 44)))
      let xs = []
      let ys = []
      let ks = []
      for (;;) {
        xs = []
        ys = []
        ks = []
        // lattice anchored to the canvas origin so letters and background grid share it
        for (let y = Math.ceil(sy / step) * step + step / 2; y < sy + sh; y += step) {
          const row = Math.floor(y - sy) * dw
          let ci = 0
          for (let x = Math.ceil(sx / step) * step + step / 2; x < sx + dw; x += step) {
            if (data[(row + Math.floor(x - sx)) * 4 + 3] < 128) continue
            while (ci < edges.length - 1 && x > edges[ci]) ci++
            xs.push(x)
            ys.push(y)
            ks.push(letters > 1 ? letterOf[ci] / (letters - 1) : 0)
          }
        }
        if (xs.length <= MAX_DOTS || step >= 8) break
        step++
      }

      n = xs.length
      hx = Float32Array.from(xs)
      hy = Float32Array.from(ys)
      key = Float32Array.from(ks)
      px = Float32Array.from(xs)
      py = Float32Array.from(ys)
      vx = new Float32Array(n)
      vy = new Float32Array(n)
      bucket = new Uint8Array(n)
      dot = Math.max(1.3, step * 0.58)
      waves.length = 0
      buildGrid(step)
      return true
    }

    // ── simulation ────────────────────────────────────────────────────────────
    const simulate = (dt) => {
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i]
        w.age += dt
        w.r = w.age * w.speed
        const T = w.T
        w.env = smooth(w.age / 0.12) * (1 - 0.45 * clamp01(w.age / T)) * (1 - smooth((w.age - T) / 0.55))
        if (w.age > T + 0.55) waves.splice(i, 1)
      }
      const nw = waves.length
      const K = 1 / fs
      let moving = nw > 0
      const hotT = amp * 0.45
      const warmT = amp * 0.12

      for (let i = 0; i < n; i++) {
        const ox = hx[i]
        const oy = hy[i]
        let tx = ox
        let ty = oy
        for (let j = 0; j < nw; j++) {
          const w = waves[j]
          const dx = ox - w.x
          const dy = oy - w.y
          const d = Math.sqrt(dx * dx + dy * dy) + 0.001
          const u = (d - w.r) / w.width
          if (u > 3.2) continue // the ring hasn't reached this dot yet
          const e = w.env * amp
          const g = Math.exp(-0.5 * u * u)
          const nx = dx / d
          const ny = dy / d
          // compress onto the crest: behind → outward, ahead → inward
          const radial = -u * g * 1.9 * e
          // gentle twist along the crest
          const tang = Math.sin(d * K * 5.5 - w.age * 4.2) * g * 0.42 * e
          // organic ripple in the wake, fading as the ring moves on
          const wake = u < 0 ? Math.exp(u * 0.45) * 0.2 * e : g * 0.2 * e
          tx += nx * radial - ny * tang + wake * Math.sin(oy * K * 9 + ox * K * 1.3 + w.age * 4)
          ty += ny * radial + nx * tang + wake * 0.75 * Math.cos(ox * K * 7 - w.age * 3.3)
        }
        let x = px[i]
        let y = py[i]
        let ax = (tx - x) * SPRING - vx[i] * DAMPING
        let ay = (ty - y) * SPRING - vy[i] * DAMPING
        vx[i] += ax * dt
        vy[i] += ay * dt
        x += vx[i] * dt
        y += vy[i] * dt
        px[i] = x
        py[i] = y
        const ddx = x - ox
        const ddy = y - oy
        const off2 = ddx * ddx + ddy * ddy
        bucket[i] = off2 > hotT * hotT ? 2 : off2 > warmT * warmT ? 1 : 0
        if (!moving && (off2 > 0.0025 || Math.abs(vx[i]) + Math.abs(vy[i]) > 0.05)) moving = true
      }
      if (!moving) {
        // snap home so the resting state is pixel-exact
        px.set(hx)
        py.set(hy)
        vx.fill(0)
        vy.fill(0)
        bucket.fill(0)
      }
      return moving
    }

    // ── rendering ─────────────────────────────────────────────────────────────
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      if (!n) return
      if (grid) ctx.drawImage(grid, 0, 0, W, H)

      const r = reveal.p
      const revealing = r < 1
      const rise = bh * 1.15
      if (revealing) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, W, by + bh + fs * 0.06) // the old per-letter mask
        ctx.clip()
      }
      const sizes = [dot, dot * 1.18, dot * 1.5]
      const fills = [colors.base, colors.base, colors.hot]
      for (let b = 0; b < 3; b++) {
        const s = sizes[b]
        const h = s / 2
        ctx.beginPath()
        let any = false
        for (let i = 0; i < n; i++) {
          if (bucket[i] !== b) continue
          let y = py[i]
          if (revealing) {
            const l = clamp01(r * (1 + STAGGER) - key[i] * STAGGER)
            const k = 1 - l
            y += k * k * k * rise
          }
          ctx.rect(px[i] - h, y - h, s, s)
          any = true
        }
        if (!any) continue
        ctx.fillStyle = fills[b]
        ctx.globalAlpha = b === 1 ? 0.9 : 1
        ctx.fill()
      }
      if (pulse > 0) {
        // reduced-motion feedback: a brief glow, no movement
        ctx.globalAlpha = pulse * 0.85
        ctx.fillStyle = colors.hot
        ctx.beginPath()
        for (let i = 0; i < n; i++) ctx.rect(px[i] - dot / 2, py[i] - dot / 2, dot, dot)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      if (revealing) ctx.restore()
    }

    // ── loop: runs only while something moves ───────────────────────────────
    const loop = (now) => {
      raf = 0
      if (dead) return
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      let busy = false
      if (!reduce) busy = simulate(dt)
      if (pulse > 0) {
        pulse = Math.max(0, pulse - dt * 1.6)
        busy = busy || pulse > 0
      }
      draw()
      if (busy && onScreen) raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (raf || dead) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
    const redraw = () => {
      if (!raf) draw()
    }

    api.current.trigger = (clientX, clientY) => {
      if (!n) return
      if (reduce) {
        pulse = 1
        start()
        return
      }
      const cr = canvas.getBoundingClientRect()
      const x = clientX == null ? bx + bw / 2 : clientX - cr.left
      const y = clientY == null ? by + bh / 2 : clientY - cr.top
      // far enough to sweep every letter
      const far = Math.max(Math.hypot(x - bx, y - by), Math.hypot(x - bx - bw, y - by), Math.hypot(x - bx, y - by - bh), Math.hypot(x - bx - bw, y - by - bh))
      const T = Math.min(2.4, Math.max(1.2, far / (fs * 4.2)))
      if (waves.length >= MAX_WAVES) waves.shift()
      waves.push({ x, y, age: 0, r: 0, env: 0, T, speed: far / T, width: fs * 0.28 })
      start()
    }

    // ── lifecycle ─────────────────────────────────────────────────────────────
    let pending = 0
    const rebuild = () => {
      cancelAnimationFrame(pending)
      pending = requestAnimationFrame(() => {
        if (build()) redraw()
      })
    }
    readColors()
    rebuild()
    document.fonts?.ready.then(() => !dead && rebuild())

    const ro = new ResizeObserver(rebuild)
    ro.observe(box)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      if (onScreen && (waves.length || pulse)) start()
    })
    io.observe(canvas)
    const unsub = subscribe(() =>
      requestAnimationFrame(() => {
        readColors()
        if (n) buildGrid(Math.max(2, Math.round(dot / 0.58)))
        redraw()
      }),
    )

    let tween
    if (!reduce) {
      // same scroll-scrubbed "letters rise into place" entrance the solid wordmark had
      tween = gsap.to(reveal, {
        p: 1,
        ease: 'none',
        onUpdate: redraw,
        scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
      })
    }

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      cancelAnimationFrame(pending)
      ro.disconnect()
      io.disconnect()
      unsub()
      tween?.scrollTrigger?.kill()
      tween?.kill()
    }
  }, [text])

  const onClick = (e) => {
    // keyboard activation (detail 0) starts the wave from the centre
    if (e.detail === 0) api.current.trigger()
    else api.current.trigger(e.clientX, e.clientY)
  }

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{ left: '-6%', top: '-60%', width: '112%', height: '220%' }}
      />
      <button
        type="button"
        onClick={onClick}
        className="relative block w-full cursor-pointer rounded-sm [-webkit-tap-highlight-color:transparent]"
      >
        <span ref={boxRef} aria-hidden="true" className={`block text-transparent ${className ?? ''}`}>
          {text}
        </span>
        <span className="sr-only">{text} — play the particle animation</span>
      </button>
    </div>
  )
}

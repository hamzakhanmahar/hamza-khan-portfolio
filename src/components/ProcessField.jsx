import { useEffect, useMemo, useRef } from 'react'
import { useCanvasLoop } from '../motion/useCanvasLoop.js'

const N = 1100

/* ---- shape builders: outlines sampled into N evenly spaced points, in a -1..1 box ---- */
function sample(segments, n = N) {
  // segments: functions f(u) → [x, y] for u in 0..1, each with an approximate length
  const lens = segments.map((s) => s.len)
  const total = lens.reduce((a, b) => a + b, 0)
  const pts = []
  segments.forEach((s, i) => {
    const count = i === segments.length - 1 ? n - pts.length : Math.round((lens[i] / total) * n)
    for (let k = 0; k < count; k++) pts.push(s.at((k + Math.random() * 0.6) / Math.max(1, count)))
  })
  return pts
}
const line = (x1, y1, x2, y2) => ({ len: Math.hypot(x2 - x1, y2 - y1), at: (u) => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u] })
const circle = (cx, cy, r, a0 = 0, a1 = Math.PI * 2) => ({ len: Math.abs(a1 - a0) * r, at: (u) => [cx + Math.cos(a0 + (a1 - a0) * u) * r, cy + Math.sin(a0 + (a1 - a0) * u) * r] })
const rect = (x, y, w, h) => [line(x, y, x + w, y), line(x + w, y, x + w, y + h), line(x + w, y + h, x, y + h), line(x, y + h, x, y)]
const curve = (x1, y1, cx, cy, x2, y2) => ({
  len: Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy),
  at: (u) => [(1 - u) ** 2 * x1 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * cy + u * u * y2],
})

const SHAPES = {
  // conversation: speech bubble with a tail and three dots
  bubble: () =>
    sample([
      ...rect(-0.75, -0.6, 1.5, 0.95),
      line(-0.35, 0.35, -0.55, 0.7),
      line(-0.55, 0.7, -0.1, 0.35),
      circle(-0.35, -0.12, 0.09),
      circle(0, -0.12, 0.09),
      circle(0.35, -0.12, 0.09),
    ]),
  // three stacked layers: client → API → data
  layers: () =>
    sample([
      ...rect(-0.7, -0.78, 1.4, 0.38),
      ...rect(-0.7, -0.19, 1.4, 0.38),
      ...rect(-0.7, 0.4, 1.4, 0.38),
      line(0, -0.4, 0, -0.19),
      line(0, 0.19, 0, 0.4),
      circle(-0.5, -0.59, 0.05),
      circle(-0.5, 0, 0.05),
      circle(-0.5, 0.59, 0.05),
    ]),
  // a browser window with a component grid
  browser: () =>
    sample([
      ...rect(-0.85, -0.7, 1.7, 1.4),
      line(-0.85, -0.45, 0.85, -0.45),
      circle(-0.72, -0.575, 0.04),
      circle(-0.6, -0.575, 0.04),
      circle(-0.48, -0.575, 0.04),
      ...rect(-0.7, -0.3, 0.6, 0.85),
      ...rect(0.0, -0.3, 0.7, 0.38),
      ...rect(0.0, 0.17, 0.7, 0.38),
    ]),
  // git history: main line, a feature branch that merges back
  branches: () =>
    sample([
      line(-0.45, -0.85, -0.45, 0.85),
      curve(-0.45, -0.45, 0.35, -0.4, 0.35, 0),
      curve(0.35, 0, 0.35, 0.4, -0.45, 0.45),
      circle(-0.45, -0.75, 0.08),
      circle(-0.45, -0.1, 0.08),
      circle(-0.45, 0.75, 0.08),
      circle(0.35, 0, 0.09),
      circle(-0.45, 0.45, 0.08),
    ]),
}

/**
 * Particle formation for the Process section. Dots spring towards the current shape; on a
 * stage change they burst outwards and re-form into the next one. Purely decorative.
 */
export default function ProcessField({ shapes, stage, className }) {
  const ref = useRef(null)
  const targets = useMemo(() => shapes.map((s) => SHAPES[s]()), [shapes])
  const state = useRef(null)
  if (!state.current) {
    const p = new Float32Array(N * 4) // x, y, vx, vy
    targets[0].forEach(([x, y], i) => {
      p[i * 4] = x + (Math.random() - 0.5) * 2
      p[i * 4 + 1] = y + (Math.random() - 0.5) * 2
    })
    state.current = { p, seeds: Float32Array.from({ length: N }, () => Math.random() * 6.28), stage: 0 }
  }

  const api = useCanvasLoop(ref, (ctx, { w, h, t, dt, colors, reduce }) => {
    const s = state.current
    const tgt = targets[s.stage]
    const scale = Math.min(w, h) * 0.42
    const cx = w / 2
    const cy = h / 2
    const step = reduce ? 0 : Math.min(2, dt * 60)
    ctx.fillStyle = colors.accent
    for (let i = 0; i < N; i++) {
      const o = i * 4
      const seed = s.seeds[i]
      const tx = tgt[i][0] + Math.sin(t * 0.8 + seed) * 0.012
      const ty = tgt[i][1] + Math.cos(t * 0.7 + seed * 1.3) * 0.012
      if (reduce) {
        s.p[o] = tx
        s.p[o + 1] = ty
      } else {
        s.p[o + 2] = (s.p[o + 2] + (tx - s.p[o]) * 0.018 * step) * Math.pow(0.88, step)
        s.p[o + 3] = (s.p[o + 3] + (ty - s.p[o + 1]) * 0.018 * step) * Math.pow(0.88, step)
        s.p[o] += s.p[o + 2] * step
        s.p[o + 1] += s.p[o + 3] * step
      }
      const size = i % 7 === 0 ? 2.2 : 1.5
      ctx.globalAlpha = i % 5 === 0 ? 0.45 : 0.9
      ctx.fillRect(cx + s.p[o] * scale - size / 2, cy + s.p[o + 1] * scale - size / 2, size, size)
    }
    ctx.globalAlpha = 1
  })

  // stage change → burst outwards, then the springs pull every dot into the new shape
  useEffect(() => {
    const s = state.current
    if (s.stage === stage) return
    s.stage = stage
    for (let i = 0; i < N; i++) {
      const o = i * 4
      const a = Math.random() * Math.PI * 2
      const f = 0.02 + Math.random() * 0.05
      s.p[o + 2] += Math.cos(a) * f + s.p[o] * 0.03
      s.p[o + 3] += Math.sin(a) * f + s.p[o + 1] * 0.03
    }
    api.current.redraw()
  }, [stage, api])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}

import { useRef } from 'react'
import { useCanvasLoop } from '../motion/useCanvasLoop.js'

/** A slowly tumbling torus of accent dots (sits behind the hero portrait). Decorative. */
const U = 64
const V = 16
export default function ParticleRing({ className }) {
  const ref = useRef(null)

  useCanvasLoop(ref, (ctx, { w, h, t, colors }) => {
    const R = Math.min(w, h) * 0.34
    const r = R * 0.36
    const a1 = t * 0.18 + 0.6
    const a2 = t * 0.11 + 0.9
    const s1 = Math.sin(a1)
    const c1 = Math.cos(a1)
    const s2 = Math.sin(a2)
    const c2 = Math.cos(a2)
    const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight))
    ctx.fillStyle = colors.accent
    for (let i = 0; i < U; i++) {
      const u = (i / U) * Math.PI * 2
      for (let j = 0; j < V; j++) {
        const v = (j / V) * Math.PI * 2 + t * 0.4
        let x = (R + r * Math.cos(v)) * Math.cos(u)
        let y = (R + r * Math.cos(v)) * Math.sin(u)
        let z = r * Math.sin(v)
        // tumble: rotate around X then Y
        const y1 = y * c1 - z * s1
        const z1 = y * s1 + z * c1
        const x2 = x * c2 + z1 * s2
        const z2 = -x * s2 + z1 * c2
        x = x2
        y = y1
        z = z2
        const p = 1 / (1 + z / (R * 3.2))
        const size = 1.7 * p * (1 + scroll * 0.6)
        ctx.globalAlpha = Math.max(0.12, Math.min(0.95, 0.55 * p + (z < 0 ? 0.35 : 0)))
        ctx.fillRect(w / 2 + x * p - size / 2, h / 2 + y * p - size / 2, size, size)
      }
    }
    ctx.globalAlpha = 1
  })

  return <canvas ref={ref} aria-hidden="true" className={className} />
}

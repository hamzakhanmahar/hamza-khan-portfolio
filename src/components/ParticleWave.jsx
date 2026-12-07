import { useRef } from 'react'
import { useCanvasLoop } from '../motion/useCanvasLoop.js'

/**
 * Dotted terrain: a perspective grid of dots whose height is a sum of travelling sine waves.
 * Crests pick up the accent colour. Scrolling the page lifts the amplitude and speeds the
 * swell (reads window.scrollY each frame — no listeners, no React state). Decorative.
 */
export default function ParticleWave({ className }) {
  const ref = useRef(null)

  useCanvasLoop(ref, (ctx, { w, h, t, colors }) => {
    const small = w < 640
    const COLS = small ? 64 : 132
    const ROWS = small ? 26 : 36
    const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight))
    const amp = 1 + scroll * 1.4
    const tt = t * (1 + scroll * 0.8)
    const k = h * 0.8
    const accent = []

    ctx.fillStyle = colors.fg
    for (let r = 0; r < ROWS; r++) {
      const z = 0.85 + (r / (ROWS - 1)) * 4.4 // near → far
      const spread = 1.15 + z * 0.95
      const fade = 1 - (z - 0.85) / 4.6
      for (let c = 0; c < COLS; c++) {
        const X = ((c / (COLS - 1)) - 0.5) * 2 * spread
        const Y =
          amp *
          (0.2 * Math.sin(X * 1.5 + tt * 0.55 + z * 0.9) +
            0.13 * Math.sin(z * 2.1 - tt * 0.75 + X * 0.6) +
            0.05 * Math.sin((X + z) * 4.6 + tt * 1.25))
        const sx = w / 2 + (X / z) * w * 0.42
        const sy = h * 0.04 + ((1 - Y) / z) * k
        if (sx < -4 || sx > w + 4 || sy > h + 4) continue
        const size = Math.max(0.7, Math.min(2.6, 2.3 / z))
        const a = fade * (0.35 + Math.max(0, Y) * 1.6)
        if (Y > 0.24 * amp) {
          accent.push(sx, sy, size, a)
          continue
        }
        ctx.globalAlpha = Math.min(0.85, a)
        ctx.fillRect(sx, sy, size, size)
      }
    }
    ctx.fillStyle = colors.accent
    for (let i = 0; i < accent.length; i += 4) {
      ctx.globalAlpha = Math.min(1, accent[i + 3] + 0.25)
      ctx.fillRect(accent[i], accent[i + 1], accent[i + 2], accent[i + 2])
    }
    ctx.globalAlpha = 1
  })

  return <canvas ref={ref} aria-hidden="true" className={className} />
}

import { useEffect, useRef } from 'react'
import { cssVar, subscribe } from '../theme/theme.js'
import { prefersReducedMotion } from '../utils/scroll.js'

/**
 * Drives a 2D canvas: sized to its CSS box at a capped device-pixel-ratio, redrawn every
 * frame only while on screen and the tab is visible. Reduced motion → a single still frame.
 * Colours come from the theme tokens resolved on the canvas element (so scoped .mode-dark
 * sections work) and are re-read whenever the theme changes.
 *
 * draw(ctx, { w, h, t, dt, colors, reduce }) — `t` is seconds since start.
 * Returns a ref whose .current.redraw() forces a frame (e.g. after external state changes).
 */
export function useCanvasLoop(canvasRef, draw) {
  const drawRef = useRef(draw)
  drawRef.current = draw
  const api = useRef({ redraw: () => {} })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = prefersReducedMotion()
    const colors = {}
    let w = 0
    let h = 0
    let raf = 0
    let onScreen = false
    let last = performance.now()
    const start = last

    const readColors = () => {
      for (const k of ['fg', 'muted', 'accent', 'accent-ink', 'bg']) colors[k] = cssVar(canvas, `--${k}`)
    }
    const frame = (now = performance.now()) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, w, h)
      drawRef.current(ctx, { w, h, t: reduce ? 4 : (now - start) / 1000, dt, colors, reduce })
    }
    const loop = (now) => {
      frame(now)
      raf = requestAnimationFrame(loop)
    }
    const run = () => {
      const should = onScreen && !reduce && document.visibilityState === 'visible'
      if (should && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else if (!should && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      w = r.width
      h = r.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!raf) frame()
    }

    readColors()
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      run()
    })
    io.observe(canvas)
    const onVis = () => run()
    document.addEventListener('visibilitychange', onVis)
    // theme switch: the new attribute is set synchronously, so read on the next frame
    const unsub = subscribe(() =>
      requestAnimationFrame(() => {
        readColors()
        if (!raf) frame()
      }),
    )
    api.current.redraw = () => !raf && frame()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      unsub()
    }
  }, [canvasRef])

  return api
}

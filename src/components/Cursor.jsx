import { useEffect, useRef } from 'react'
import { gsap } from '../motion/gsap.js'
import { useMedia } from '../hooks/useMedia.js'
import { NAVIGATE_EVENT } from '../router/router.js'

const INTERACTIVE = '[data-cursor], a, button, [role="button"], label, summary, input, textarea, select'

/**
 * Dot + trailing ring. Positions are written by gsap.quickTo (no React renders); the mode
 * (default / link / view / text / hidden) is a data attribute that CSS styles.
 * Elements opt into the big labelled state with data-cursor="view" (+ data-cursor-label).
 * Only for fine pointers without reduced motion; the native cursor returns otherwise.
 */
export default function Cursor() {
  const enabled = useMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const root = useRef(null)
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const el = root.current
    const html = document.documentElement
    html.classList.add('has-cursor')
    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50 })
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3' })
    let visible = false

    const move = (e) => {
      if (!visible) {
        visible = true
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY })
        el.dataset.visible = 'true'
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest?.(INTERACTIVE)
      let mode = 'default'
      let text = ''
      if (t) {
        if (t.matches('input, textarea, select')) mode = 'text'
        else if (t.dataset.cursor === 'view') {
          mode = 'view'
          text = t.dataset.cursorLabel || 'View'
        } else mode = 'link'
      }
      el.dataset.mode = mode
      label.current.textContent = text
    }
    const hide = () => {
      visible = false
      el.dataset.visible = 'false'
    }
    // the hovered link may vanish with the old page without any pointer event: reset
    const reset = () => {
      el.dataset.mode = 'default'
      label.current.textContent = ''
    }
    const down = () => (el.dataset.down = 'true')
    const up = () => (el.dataset.down = 'false')

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    html.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener(NAVIGATE_EVENT, reset)
    return () => {
      window.removeEventListener(NAVIGATE_EVENT, reset)
      html.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      html.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={root} className="cursor" data-mode="default" data-visible="false" aria-hidden="true">
      <div ref={ring} className="cursor-ring">
        <div className="cursor-ring-inner">
          <span ref={label} className="cursor-label" />
        </div>
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  )
}

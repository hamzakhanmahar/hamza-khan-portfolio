import { useEffect, useRef } from 'react'
import { gsap } from '../motion/gsap.js'

/**
 * Magnetic pull towards the pointer. Moves the element with the CSS `translate` property so
 * it composes with any existing `transform` (hover lifts, active press) instead of fighting it.
 * Fine pointers without reduced motion only.
 */
export function useMagnetic(strength = 0.3) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!mq.matches) return
    const pos = { x: 0, y: 0 }
    const apply = () => (el.style.translate = `${pos.x.toFixed(2)}px ${pos.y.toFixed(2)}px`)
    const tx = gsap.quickTo(pos, 'x', { duration: 0.7, ease: 'power3', onUpdate: apply })
    const ty = gsap.quickTo(pos, 'y', { duration: 0.7, ease: 'power3', onUpdate: apply })
    let rect = null
    const enter = () => (rect = el.getBoundingClientRect())
    const move = (e) => {
      rect ??= el.getBoundingClientRect()
      tx((e.clientX - (rect.left + rect.width / 2)) * strength)
      ty((e.clientY - (rect.top + rect.height / 2)) * strength)
    }
    const leave = () => {
      rect = null
      tx(0)
      ty(0)
    }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(pos)
      el.style.translate = ''
    }
  }, [strength])
  return ref
}

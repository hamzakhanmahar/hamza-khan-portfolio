import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap.js'
import { setLenis } from './lenis.js'
import { usePrefersReducedMotion } from '../hooks/useMedia.js'

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock.
 * Lenis moves the real window scroll, so native anchors, position: sticky, IntersectionObserver
 * and keyboard scrolling all keep working. Not created at all for reduced-motion users, and
 * touch input stays native (syncTouch off).
 */
export default function SmoothScroll() {
  const reduce = usePrefersReducedMotion()

  useEffect(() => {
    if (reduce) return
    const lenis = new Lenis({ autoRaf: false, anchors: false, lerp: 0.1, syncTouch: false })
    setLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      setLenis(null)
    }
  }, [reduce])

  return null
}

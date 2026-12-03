import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

/**
 * Single GSAP entry point: import gsap / ScrollTrigger / useGSAP from here, never from 'gsap'
 * directly, so plugins are registered exactly once. Further plugins (e.g. SplitText) are
 * registered here when a phase first needs them, so unused code never ships.
 */
gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Motion tokens (mirrors --ease-* / --dur-* in index.css). */
export const EASE = {
  out: 'expo.out',
  inOut: 'power4.inOut',
  soft: 'power3.out',
}
export const DUR = { fast: 0.25, base: 0.6, slow: 1.2 }

/**
 * Media conditions for gsap.matchMedia(). Every animation lives inside one of these, and every
 * "hidden" start state is set by GSAP inside it, so reduced-motion users (and no-JS) simply see
 * the finished layout.
 */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  desk: '(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  touch: '(prefers-reduced-motion: no-preference) and (not ((hover: hover) and (pointer: fine) and (min-width: 1024px)))',
}

gsap.defaults({ ease: EASE.out, duration: DUR.base })
// mobile URL-bar show/hide shouldn't re-run every trigger
ScrollTrigger.config({ ignoreMobileResize: true })

// web fonts change line lengths → recompute trigger positions once they are in
if (typeof document !== 'undefined') document.fonts?.ready.then(() => ScrollTrigger.refresh())

export { gsap, ScrollTrigger, useGSAP }

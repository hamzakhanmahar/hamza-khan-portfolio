import { getLenis } from '../motion/lenis.js'
import { transitionTo } from '../router/transition.js'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Fired once lazily-loaded content has mounted and the page height is final. */
export const LAYOUT_EVENT = 'hk:layoutchange'

/**
 * Scrolls to a section (through Lenis when active), updates the URL hash and moves focus for
 * keyboard / screen-reader users. Both paths honour html { scroll-padding-top }.
 */
export function goTo(id, { updateHash = true, immediate = false } = {}) {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = getLenis()
  if (lenis) {
    // Lenis caches the scroll limit; re-measure so late-mounted content (lazy sections) is reachable
    lenis.resize()
    lenis.scrollTo(el, { immediate })
  }
  else el.scrollIntoView({ behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  if (updateHash) history.replaceState(null, '', id === 'home' ? window.location.pathname : `#${id}`)
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

/** Jump to a home-page section from anywhere: scroll on the home page, page transition elsewhere. */
export function goToSection(id) {
  if (window.location.pathname !== '/') transitionTo(id === 'home' ? '/' : `/#${id}`)
  else goTo(id)
}

/** href for a home-page section that also works from case-study pages and without JS. */
export const sectionHref = (id) => (id === 'home' ? '/' : `/#${id}`)

/** onClick helper for in-page anchors; keeps real href for open-in-new-tab / no-JS. */
export function anchorClick(id, after) {
  return (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
    e.preventDefault()
    goToSection(id)
    after?.()
  }
}

/** Instant scroll to a y position (route changes, restoration). */
export function scrollToY(y) {
  const lenis = getLenis()
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(y, { immediate: true, force: true })
  } else window.scrollTo(0, y)
}

/** Page scroll lock for overlays (mobile menu). Pauses Lenis as well as native scrolling. */
let lockedOverflow = null
export function lockScroll() {
  if (lockedOverflow !== null) return
  lockedOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  getLenis()?.stop()
}
export function unlockScroll() {
  if (lockedOverflow === null) return
  document.documentElement.style.overflow = lockedOverflow
  lockedOverflow = null
  getLenis()?.start()
}

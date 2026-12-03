import { gsap } from '../motion/gsap.js'
import { navigate } from './router.js'
import { preload, loadCaseStudy } from './routes.js'
import { prefersReducedMotion } from '../utils/scroll.js'

/**
 * Page transition: an accent curtain rises over the page (with the destination's name),
 * the route changes underneath it, then the curtain lifts off the new page.
 * The overlay element lives in <PageTransition />, which registers itself here.
 */
let overlay = null
let busy = false

export function registerOverlay(el) {
  overlay = el
  return () => {
    if (overlay === el) overlay = null
  }
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

export async function transitionTo(to, { title = '' } = {}) {
  const here = window.location.pathname + window.location.hash
  if (busy || to === here) return
  if (!overlay || prefersReducedMotion()) {
    if (to.startsWith('/work/')) await loadCaseStudy()
    navigate(to)
    return
  }
  busy = true
  preload(to)
  const label = overlay.querySelector('[data-label]')
  label.textContent = title

  const cover = gsap
    .timeline()
    .set(overlay, { visibility: 'visible' })
    .fromTo(overlay, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power4.inOut' })
    .fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, '-=0.3')
  await Promise.all([cover, to.startsWith('/work/') ? loadCaseStudy() : null])

  navigate(to)
  await nextFrame()

  await gsap
    .timeline()
    .to(label, { yPercent: -110, duration: 0.4, ease: 'power3.in' })
    .to(overlay, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: 'power4.inOut' }, '-=0.15')
    .set(overlay, { visibility: 'hidden' })
  busy = false
}

import { useEffect, useRef, useState } from 'react'
import { gsap } from '../motion/gsap.js'
import { profile } from '../data/profile.js'
import { SplitText } from './SplitText.jsx'

const MIN_S = 1.1 // counter never finishes faster than this (no flash)
const MAX_MS = 2400 // and never waits longer than this for assets

/** Resolves when web fonts and the hero portrait are ready (capped at MAX_MS). */
function assetsReady() {
  const fonts = document.fonts?.ready ?? Promise.resolve()
  const portrait = new Promise((resolve) => {
    const img = new Image()
    img.onload = img.onerror = resolve
    img.src = window.innerWidth < 640 ? profile.photo.src480 : profile.photo.src
  })
  return Promise.race([Promise.all([fonts, portrait]), new Promise((r) => setTimeout(r, MAX_MS))])
}

/**
 * Intro: name rises in, a 000→100 counter tracks real asset loading, then an accent curtain
 * sweeps up and the whole screen lifts away to reveal the hero. Shown once per session and
 * never for reduced motion (App decides). `onReveal` fires as the hero starts to show,
 * `onComplete` once the loader can unmount.
 */
export default function Loader({ onReveal, onComplete }) {
  const root = useRef(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const el = root.current
    const q = (s) => el.querySelectorAll(s)
    const count = el.querySelector('[data-count]')
    const bar = el.querySelector('[data-bar]')
    const progress = { v: 0 }
    const render = () => {
      const v = Math.round(progress.v)
      count.textContent = String(v).padStart(3, '0')
      bar.style.transform = `scaleX(${v / 100})`
    }
    const ctx = gsap.context(() => {})
    let cancelled = false

    ctx.add(() => {
      gsap.from(q('.split-item'), { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.035, delay: 0.1 })
      gsap.from(q('[data-fade]'), { opacity: 0, y: 12, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.35 })
      gsap.to(progress, { v: 82, duration: MIN_S, ease: 'power2.inOut', onUpdate: render })
    })

    const started = performance.now()
    assetsReady().then(() => {
      if (cancelled) return
      const wait = Math.max(0, MIN_S - (performance.now() - started) / 1000)
      ctx.add(() => {
        gsap
          .timeline({ delay: wait })
          .to(progress, { v: 100, duration: 0.45, ease: 'power3.out', onUpdate: render })
          .to(q('.split-item, [data-fade], [data-count-wrap]'), { yPercent: -120, opacity: 0, duration: 0.6, ease: 'power3.in', stagger: 0.012 }, '+=0.1')
          .fromTo('[data-curtain]', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power4.inOut' }, '-=0.35')
          .add(() => onReveal?.())
          .to(el, { yPercent: -100, duration: 1, ease: 'power4.inOut' })
          .add(() => {
            setDone(true)
            onComplete?.()
          })
      })
    })

    return () => {
      cancelled = true
      ctx.revert()
    }
    // runs once per mount; callbacks are stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (done) return null
  return (
    <div
      ref={root}
      className="fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden bg-bg p-[clamp(1.25rem,4vw,3rem)] text-fg"
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="flex items-start justify-between gap-6">
        <p className="eyebrow" data-fade>Portfolio — {new Date().getFullYear()}</p>
        <p className="eyebrow text-right" data-fade>{profile.location}</p>
      </div>

      <div>
        <p className="font-serif text-[clamp(1.4rem,1rem+1.6vw,2.4rem)] italic leading-none text-muted" data-fade>
          {profile.title}
        </p>
        <p className="display mt-3 uppercase">
          <SplitText text={profile.name} by="chars" />
        </p>
      </div>

      <div className="flex items-end justify-between gap-6">
        <div className="h-px w-[min(18rem,40vw)] bg-line-strong" data-fade>
          <div data-bar className="h-full origin-left scale-x-0 bg-accent" />
        </div>
        <div className="overflow-hidden" data-count-wrap>
          <p data-count className="font-mono text-[clamp(3rem,2rem+6vw,8rem)] font-medium leading-none tabular-nums tracking-tight">
            000
          </p>
        </div>
      </div>

      <div data-curtain className="pointer-events-none absolute inset-0 bg-accent" style={{ clipPath: 'inset(100% 0% 0% 0%)' }} />
    </div>
  )
}

import { useCallback, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import ServiceArt from '../components/ServiceArt.jsx'
import CurvedRing from '../components/CurvedRing.jsx'
import { SplitText } from '../components/SplitText.jsx'
import { services } from '../data/services.js'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { prefersReducedMotion } from '../utils/scroll.js'

const total = services.length
const num = (i) => String(i + 1).padStart(2, '0')

/** Card colours: the front card is paper; the others alternate ink and accent. */
const surfaceFor = (i, active) => (active ? 'paper' : i % 2 ? 'accent' : 'ink')

/** A service card face, laid out at the ring's card size (px). */
function ServiceFace({ service, i, active, W }) {
  return (
    <div data-surface={surfaceFor(i, active)} className="svc-card flex size-full flex-col !shadow-none" style={{ padding: W * 0.075 }}>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div className="aspect-[4/3] w-full max-w-[17rem]">
          <ServiceArt kind={service.art} />
        </div>
      </div>
      <p className="svc-mute font-mono text-[0.72rem] tracking-[0.14em]">
        {num(i)} / {num(total - 1)}
      </p>
      <h3 className="mt-2 font-semibold leading-[1.06] tracking-[-0.03em]" style={{ fontSize: Math.max(17, W * 0.068) }}>
        {service.title}
      </h3>
      <p className="svc-mute mt-2.5 line-clamp-4 leading-[1.55]" style={{ fontSize: Math.max(12, W * 0.036) }}>
        {service.text}
      </p>
    </div>
  )
}

/**
 * Services — the same curved ring as Selected work: portrait service cards orbiting the
 * oversized SERVICES word. Drag / swipe, arrow buttons or ← → to spin; click the front card
 * for the next one.
 */
export default function Services() {
  const root = useRef(null)
  const ring = useRef(null)
  const [index, setIndex] = useState(0)
  const service = services[index]
  const go = (dir) => ring.current?.go(dir)

  const renderFace = useCallback((s, i, active, geo) => <ServiceFace service={s} i={i} active={active} W={geo.W} />, [])
  const next = useCallback(() => ring.current?.go(1), [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        // section panel opens from an inset card to full bleed
        gsap.fromTo(
          root.current.querySelector('[data-panel]'),
          { clipPath: 'inset(6% 4% 0% 4% round 2.5rem)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0rem)', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'top 25%', scrub: true } },
        )
      })
    },
    { scope: root },
  )

  // service title rolls in on each change
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from(root.current.querySelectorAll('[data-info] .split-item'), { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.02 })
      gsap.from(root.current.querySelectorAll('[data-info-fade]'), { y: 12, opacity: 0, duration: 0.8, ease: 'expo.out', delay: 0.1 })
    },
    { scope: root, dependencies: [index], revertOnUpdate: true },
  )

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(-1)
    }
  }

  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="section relative isolate overflow-hidden">
      <div data-panel className="absolute inset-0 -z-10 bg-bg-2" aria-hidden="true" />
      <div className="dots dots-fade pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      <div className="container-x">
        <SectionHeader index="03" label="Services" title="What I can build with you." id="services-title">
          <p className="text-muted">Web, apps, software and the data behind them, based on the work in my CV.</p>
        </SectionHeader>
      </div>

      <div role="region" aria-roledescription="carousel" aria-label="Services" onKeyDown={onKeyDown} className="relative">
        <div className="container-x flex justify-end">
          <p className="font-mono text-[0.85rem] tabular-nums text-muted" aria-hidden="true">
            <span className="text-fg">{num(index)}</span> / {num(total - 1)}
          </p>
        </div>

        <CurvedRing
          ref={ring}
          items={services}
          renderFace={renderFace}
          onIndexChange={setIndex}
          onFrontClick={next}
          bubble="Next"
          aspect={1.3}
          strips={12}
          bend={0.56}
          size={{ small: 0.6, large: 0.24, max: 400, height: 0.78 }}
          className="h-[clamp(26rem,95vw,44rem)]"
          backdrop={
            <p className="whitespace-nowrap text-[clamp(4.6rem,22.5vw,21rem)] font-bold uppercase leading-[0.78] tracking-[-0.065em] text-accent/[0.22]">
              Services
            </p>
          }
        />

        {/* info + controls */}
        <div className="container-x relative z-10 mt-6 grid items-end gap-6 md:grid-cols-12">
          <div data-info className="min-w-0 md:col-span-8" key={service.id}>
            <h3 className="text-[clamp(1.7rem,1.2rem+1.8vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
              <span className="sr-only">{service.title}</span>
              <SplitText text={service.title} by="words" />
            </h3>
            <p data-info-fade className="mt-2 max-w-[60ch] text-[0.95rem] leading-relaxed text-muted">
              {service.text}
            </p>
          </div>

          <div className="flex items-center gap-3 md:col-span-4 md:justify-end">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous service"
              className="grid size-12 place-items-center rounded-full bg-bg text-fg shadow-[0_6px_24px_-8px_rgb(0_0_0/0.35)] ring-1 ring-line-strong transition-[background-color,color] duration-300 hover:bg-fg hover:text-bg"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next service"
              className="grid size-12 place-items-center rounded-full bg-bg text-fg shadow-[0_6px_24px_-8px_rgb(0_0_0/0.35)] ring-1 ring-line-strong transition-[background-color,color] duration-300 hover:bg-fg hover:text-bg"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {service.title}, {index + 1} of {total}
        </p>
      </div>
    </section>
  )
}

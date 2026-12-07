import { useEffect, useRef, useState } from 'react'
import { process } from '../data/process.js'
import ProcessField from '../components/ProcessField.jsx'
import { RevealText } from '../components/SplitText.jsx'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { cn } from '../utils/cn.js'

const SHAPES = process.map((s) => s.shape)
const num = (i) => String(i + 1).padStart(2, '0')

/** Geometric outlines (viewBox 0 0 100 100) that re-arrange with each stage: x, y, w, h, rx */
const FRAMES = [
  [[10, 14, 80, 52, 6], [18, 70, 16, 16, 4], [60, 74, 28, 12, 6]],
  [[12, 8, 76, 20, 4], [12, 40, 76, 20, 4], [12, 72, 76, 20, 4]],
  [[6, 12, 88, 76, 5], [14, 30, 30, 50, 3], [50, 30, 36, 22, 3]],
  [[24, 6, 6, 88, 3], [58, 36, 22, 22, 11], [10, 68, 28, 24, 12]],
]
const attr = ([x, y, width, height, rx]) => ({ x, y, width, height, rx })

/**
 * Process — always dark (in either visual theme). With motion, the stage pins and scrolling
 * steps through it: the numbered timeline advances, the copy cross-fades and the particle
 * field bursts and re-forms. Reduced motion: a plain numbered list.
 */
export default function Process() {
  const root = useRef(null)
  const [stage, setStage] = useState(0)
  const [pinned, setPinned] = useState(false)
  const shown = useRef(0)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root)
        root.current.classList.add('process-on')
        setPinned(true)
        const items = q('[data-step]')
        gsap.set(items, { autoAlpha: 0 })
        gsap.set(items[shown.current], { autoAlpha: 1 })
        const n = process.length
        const st = ScrollTrigger.create({
          trigger: q('[data-pin]')[0],
          start: 'top top',
          end: () => `+=${n * window.innerHeight * 0.8}`,
          pin: true,
          onUpdate: (self) => {
            gsap.set(q('[data-progress]'), { scaleY: self.progress })
            setStage(Math.min(n - 1, Math.floor(self.progress * n)))
          },
        })
        return () => {
          st.kill()
          root.current?.classList.remove('process-on')
          gsap.set(items, { clearProps: 'all' })
          setPinned(false)
        }
      })
    },
    { scope: root },
  )

  // cross-fade the copy and morph the outlines whenever the stage changes
  useEffect(() => {
    const from = shown.current
    if (from === stage || !root.current?.classList.contains('process-on')) return
    shown.current = stage
    const q = gsap.utils.selector(root)
    const items = q('[data-step]')
    const down = stage > from
    gsap.to(items[from], { autoAlpha: 0, y: down ? -40 : 40, filter: 'blur(8px)', duration: 0.5, ease: 'power3.in', overwrite: true })
    gsap.fromTo(
      items[stage],
      { autoAlpha: 0, y: down ? 50 : -50, filter: 'blur(8px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', delay: 0.2, overwrite: true },
    )
    q('[data-frame]').forEach((r, i) => gsap.to(r, { attr: attr(FRAMES[stage][i]), duration: 1.2, ease: 'power4.inOut', overwrite: true }))
  }, [stage])

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="mode-dark relative overflow-hidden">
      <div data-pin className="process-stage relative">
        <div className="dots dots-fade pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-x relative flex h-full flex-col py-[clamp(5rem,3rem+9vw,9rem)] lg:pt-[calc(var(--nav-h)+2rem)]">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-3">
                <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                How I work
              </p>
              <RevealText as="h2" id="process-title" text={[['From first brief '], ['to delivery.', 'font-serif font-normal italic text-accent-ink']]} className="mt-4 text-[clamp(1.8rem,1.2rem+2vw,3rem)] font-semibold leading-none tracking-[-0.04em]" />
            </div>
            <p className="meta process-only tabular-nums" aria-hidden="true">
              <span className="text-accent-ink">{num(stage)}</span> / {num(process.length - 1)}
            </p>
          </header>

          <div className="process-grid mt-12 grid flex-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* vertical numbered timeline */}
            <ol className="process-only relative hidden h-full max-h-[26rem] flex-col justify-between py-2 pl-8 lg:col-span-3 lg:flex" aria-label="Process steps">
              <span className="absolute bottom-2 left-[0.3rem] top-2 w-px bg-line-strong" aria-hidden="true" />
              <span data-progress className="absolute bottom-2 left-[0.3rem] top-2 w-px origin-top scale-y-0 bg-accent" aria-hidden="true" />
              {process.map((s, i) => (
                <li key={s.id} aria-current={pinned && i === stage ? 'step' : undefined} className="relative">
                  <span
                    className={cn(
                      'absolute -left-8 top-1/2 size-[0.65rem] -translate-y-1/2 rounded-full border transition-all duration-500',
                      i === stage ? 'scale-125 border-accent bg-accent' : i < stage ? 'border-accent bg-bg' : 'border-line-strong bg-bg',
                    )}
                    aria-hidden="true"
                  />
                  <span className={cn('block font-mono leading-none transition-all duration-700 ease-out-expo', i === stage ? 'text-[2.75rem] text-fg' : 'text-[1.1rem] text-dim')}>
                    {num(i)}
                  </span>
                  <span className={cn('mt-1 block text-[0.85rem] transition-colors duration-500', i === stage ? 'text-accent-ink' : 'text-dim')}>{s.title}</span>
                </li>
              ))}
            </ol>

            {/* stage copy (stacked + cross-faded when pinned, a list otherwise) */}
            <div className="process-steps lg:col-span-4">
              {process.map((s, i) => (
                <article key={s.id} data-step className="process-step">
                  <p className="font-mono text-[0.78rem] uppercase tracking-[0.18em] text-accent-ink">Step {num(i)}</p>
                  <h3 className="mt-3 text-[clamp(2.6rem,1.6rem+3.6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">{s.title}</h3>
                  <p className="mt-5 max-w-[38ch] text-[1.02rem] leading-relaxed text-muted">{s.text}</p>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${s.title}: key areas`}>
                    {s.tags.map((t) => (
                      <li key={t} className="tag">{t}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* particle formation + morphing geometry */}
            <div className="process-only relative mx-auto aspect-square w-full max-w-[min(30rem,78vw)] lg:col-span-5 lg:max-w-none" aria-hidden="true">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-60" fill="none">
                {FRAMES[0].map((f, i) => (
                  <rect key={i} data-frame {...attr(f)} stroke="var(--accent)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
              {pinned && <ProcessField shapes={SHAPES} stage={stage} className="absolute inset-[6%] h-[88%] w-[88%]" />}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

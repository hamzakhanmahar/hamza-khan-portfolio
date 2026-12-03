import { useEffect, useRef } from 'react'
import { ArrowRight, Download } from 'lucide-react'
import { profile } from '../data/profile.js'
import { anchorClick, sectionHref } from '../utils/scroll.js'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { SplitText } from '../components/SplitText.jsx'
import Magnetic from '../components/Magnetic.jsx'
import RollText from '../components/RollText.jsx'
import Marquee from '../components/Marquee.jsx'
import { useLocalTime } from '../hooks/useLocalTime.js'

/** What Hamza builds — each is on the CV (projects, services, experience). */
const BUILDS = ['MERN platforms', 'REST APIs', 'React interfaces', 'dashboards']
const MARQUEE = ['MERN Stack Developer', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Karachi, Pakistan']

export default function Hero({ ready }) {
  const root = useRef(null)
  const stage = useRef(null)
  const intro = useRef(null)
  const readyRef = useRef(ready)
  const time = useLocalTime(profile.timeZone)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // Intro choreography. Built paused (so start states apply before first paint) and played
      // as soon as the loader hands over — or immediately when there is no loader.
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        tl.from(q('[data-name] .split-item'), { yPercent: 118, duration: 1.4, stagger: 0.05 }, 0.05)
          .fromTo(q('[data-portrait]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power4.inOut' }, 0)
          .from(q('[data-portrait] img'), { scale: 1.35, duration: 2, ease: 'expo.out' }, 0.15)
          .from(q('[data-frame]'), { opacity: 0, x: -18, y: -18, duration: 1.2 }, 0.8)
          .from(q('[data-designation] .split-item'), { yPercent: 115, duration: 1, stagger: 0.018 }, 0.4)
          .from(q('[data-fade]'), { y: 30, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.55)
          .from(q('[data-marquee]'), { opacity: 0, yPercent: 60, duration: 1.2 }, 0.8)

        // "I build ___" — words roll through a mask, one after another (starts with the intro)
        const words = q('[data-word]')
        gsap.set(words, { yPercent: 110, opacity: 1 })
        gsap.set(words[0], { yPercent: 0 })
        const rot = gsap.timeline({ repeat: -1, paused: true })
        words.forEach((w, i) => {
          rot
            .to(w, { yPercent: -110, duration: 0.85, ease: 'power4.inOut' }, '+=1.9')
            .fromTo(
              words[(i + 1) % words.length],
              { yPercent: 110 },
              { yPercent: 0, duration: 0.85, ease: 'power4.inOut', immediateRender: false },
              '<',
            )
        })
        tl.add(() => rot.play(), 1.2)
        intro.current = tl
        if (readyRef.current) tl.play()
        return () => {
          intro.current = null
        }
      })

      // Scroll exit (desktop): the two name lines drift apart, the portrait sinks and shrinks
      mm.add(MQ.desk, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
          .to(q('[data-line="1"]'), { xPercent: -12, ease: 'none' }, 0)
          .to(q('[data-line="2"]'), { xPercent: 16, ease: 'none' }, 0)
          .to(q('[data-portrait-wrap]'), { yPercent: 16, scale: 0.9, ease: 'none' }, 0)
          .to(q('[data-copy-rest]'), { y: -60, opacity: 0, ease: 'none' }, 0)
      })
      mm.add(MQ.touch, () => {
        gsap.to(q('[data-portrait-wrap]'), {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: root },
  )

  useEffect(() => {
    readyRef.current = ready
    if (ready) intro.current?.play()
  }, [ready])

  // subtle pointer parallax on the portrait (fine pointers only)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!mq.matches) return
    const x = gsap.quickTo(el, '--px', { duration: 0.8, ease: 'power3' })
    const y = gsap.quickTo(el, '--py', { duration: 0.8, ease: 'power3' })
    const onMove = (e) => {
      x(((e.clientX / window.innerWidth) - 0.5) * -18)
      y(((e.clientY / window.innerHeight) - 0.5) * -12)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <section
      ref={root}
      id="home"
      aria-label="Introduction"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[calc(var(--nav-h)+1.25rem)] lg:pt-[calc(var(--nav-h)+1.75rem)]"
    >
      {/* ambient background: grid + two slow-drifting accent glows */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="bg-grid absolute inset-0" />
        <div className="glow-a absolute -right-[12%] top-[8%] h-[34rem] w-[34rem] rounded-full bg-accent/[0.07] blur-[120px]" />
        <div className="glow-b absolute -left-[16%] bottom-[-12%] h-[30rem] w-[30rem] rounded-full bg-accent/[0.04] blur-[130px]" />
      </div>

      <div className="container-x grid flex-1 items-center gap-10 pb-10 sm:gap-12 md:grid-cols-12 md:gap-8 lg:gap-12">
        {/* ------------------------------ copy ------------------------------ */}
        <div className="order-2 min-w-0 md:order-1 md:col-span-7">
          <p data-fade className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" aria-hidden="true" />
            Hello, I&rsquo;m
          </p>

          <h1 className="mt-5 sm:mt-6">
            <span className="sr-only">
              {profile.name}, {profile.title}
            </span>
            <span data-name className="display hero-name block uppercase">
              <span data-line="1" className="block">
                <SplitText text="Hamza" by="chars" />
              </span>
              <span data-line="2" className="block md:pl-[0.55em]">
                <SplitText text="Khan" by="chars" />
              </span>
            </span>
            <span
              data-designation
              className="mt-5 block font-mono text-[clamp(0.8rem,0.7rem+0.55vw,1.05rem)] font-medium uppercase tracking-[0.2em] text-accent sm:mt-7"
            >
              <SplitText text={profile.title} by="chars" />
            </span>
          </h1>

          <div data-copy-rest>
            <p data-fade className="mt-7 text-[clamp(1.3rem,1rem+1.3vw,2rem)] font-medium leading-tight tracking-[-0.02em]">
              <span className="sr-only">I build {BUILDS.slice(0, -1).join(', ')} and {BUILDS.at(-1)}.</span>
              <span aria-hidden="true" className="inline-flex flex-wrap items-baseline gap-x-[0.3em]">
                I build
                <span className="relative inline-grid overflow-clip pb-[0.12em] align-bottom font-serif font-normal italic text-accent">
                  {BUILDS.map((w, i) => (
                    <span key={w} data-word className="col-start-1 row-start-1 whitespace-nowrap" style={i ? { opacity: 0 } : undefined}>
                      {w}
                    </span>
                  ))}
                </span>
              </span>
            </p>

            <p data-fade className="lead mt-4 max-w-[36ch]">
              {profile.statement}
            </p>

            <div data-fade className="mt-9 flex flex-col gap-3 xs:flex-row xs:flex-wrap sm:mt-10">
              <Magnetic href={sectionHref('projects')} onClick={anchorClick('projects')} className="btn btn-primary !rounded-full">
                <RollText text="View My Work" />
                <ArrowRight size={18} className="i-arrow-right" aria-hidden="true" />
              </Magnetic>
              <Magnetic href={sectionHref('contact')} onClick={anchorClick('contact')} className="btn btn-ghost !rounded-full">
                <RollText text="Let’s Work Together" />
              </Magnetic>
            </div>

            <div data-fade className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={profile.resume.href}
                download={profile.resume.fileName}
                className="group inline-flex min-h-11 items-center gap-2.5 border-b border-line-strong pb-0.5 text-[0.95rem] font-medium text-fg transition-colors hover:border-accent hover:text-accent"
              >
                <Download size={17} className="i-arrow-down" aria-hidden="true" />
                <RollText text="Download CV" />
                <span className="meta !text-[0.7rem]" aria-hidden="true">PDF</span>
              </a>
              <a
                href={profile.resume.href}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center text-[0.9rem] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg"
              >
                View in browser
                <span className="sr-only"> (opens PDF in a new tab)</span>
              </a>
            </div>
          </div>
        </div>

        {/* ----------------------------- portrait ----------------------------- */}
        <div className="order-1 min-w-0 md:order-2 md:col-span-5">
          <div
            ref={stage}
            data-portrait-wrap
            className="relative mx-auto w-full max-w-[min(17rem,68vw)] sm:max-w-[21rem] md:ml-auto md:mr-0 md:max-w-[26rem] xl:max-w-[28rem]"
            style={{ '--px': 0, '--py': 0 }}
          >
            {/* offset outline frame */}
            <div
              data-frame
              className="portrait-shape pointer-events-none absolute inset-0 translate-x-3 translate-y-3 border border-accent/40 sm:translate-x-4 sm:translate-y-4"
              aria-hidden="true"
            />
            <div
              data-portrait
              className="portrait-shape elev-portrait relative aspect-[4/5] overflow-hidden border border-line-strong bg-bg-2"
              style={{ transform: 'translate3d(calc(var(--px) * 1px), calc(var(--py) * 1px), 0)' }}
            >
              <img
                src={profile.photo.src}
                srcSet={`${profile.photo.src480} 480w, ${profile.photo.src} 960w`}
                sizes="(min-width: 1280px) 448px, (min-width: 768px) 40vw, (min-width: 640px) 336px, min(272px, 68vw)"
                width={profile.photo.width}
                height={profile.photo.height}
                alt={profile.photo.alt}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-[50%_12%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-fg/5" aria-hidden="true" />
              <p className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-[var(--paper)] backdrop-blur-md sm:bottom-5 sm:left-5">
                <span className="pulse-dot size-1.5 rounded-full bg-[var(--lime)]" aria-hidden="true" />
                Karachi · {time}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* meta strip + scroll indicator */}
      <div data-fade className="container-x hidden items-end justify-between pb-6 text-muted lg:flex">
        <p className="meta">{profile.location} — GMT+5</p>
        <a
          href="#about"
          onClick={anchorClick('about')}
          className="meta group inline-flex min-h-11 items-center gap-3 uppercase tracking-[0.2em] transition-colors hover:text-fg"
        >
          Scroll
          <span className="relative h-10 w-px overflow-hidden bg-line-strong" aria-hidden="true">
            <span className="scroll-line absolute inset-0 bg-accent" />
          </span>
        </a>
      </div>

      {/* identity marquee */}
      <div data-marquee className="border-y border-line py-4 sm:py-5">
        <Marquee speed={55}>
          {MARQUEE.map((t, i) => (
            <span key={t} className="flex items-center">
              <span
                className={
                  i % 2
                    ? 'px-6 font-serif text-[clamp(1.75rem,1rem+2.8vw,3.5rem)] italic leading-none text-muted sm:px-9'
                    : 'px-6 text-[clamp(1.6rem,0.9rem+2.6vw,3.25rem)] font-semibold uppercase leading-none tracking-[-0.03em] sm:px-9'
                }
              >
                {t}
              </span>
              <span className="size-2 shrink-0 rounded-full bg-accent sm:size-2.5" />
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  )
}

import { useEffect, useRef } from 'react'
import { ArrowDown, ArrowRight, Download } from 'lucide-react'
import { profile } from '../data/profile.js'
import { anchorClick, sectionHref } from '../utils/scroll.js'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { SplitText } from '../components/SplitText.jsx'
import RollText from '../components/RollText.jsx'
import Marquee from '../components/Marquee.jsx'
import ParticleWave from '../components/ParticleWave.jsx'
import ParticleRing from '../components/ParticleRing.jsx'
import { useLocalTime } from '../hooks/useLocalTime.js'

/** What Hamza builds — each is on the CV (projects, services, experience). */
const BUILDS = ['MERN platforms', 'REST APIs', 'React interfaces', 'dashboards']
const MARQUEE = ['MERN Stack Developer', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Karachi, Pakistan']

export default function Hero({ ready }) {
  const root = useRef(null)
  const intro = useRef(null)
  const readyRef = useRef(ready)
  const time = useLocalTime(profile.timeZone)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // Intro choreography — built paused (start states apply before first paint), played when
      // the loader hands over, or immediately when there is no loader.
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        tl.from(q('[data-name] .split-item'), { yPercent: 120, duration: 1.5, stagger: 0.045 }, 0.1)
          .fromTo(q('[data-portrait]'), { clipPath: 'inset(100% 0% 0% 0% round 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px)', duration: 1.5, ease: 'power4.inOut' }, 0)
          .from(q('[data-portrait] img'), { scale: 1.35, duration: 2, ease: 'expo.out' }, 0.15)
          .from(q('[data-ring]'), { opacity: 0, scale: 0.7, duration: 2, ease: 'expo.out' }, 0.3)
          .from(q('[data-wave]'), { opacity: 0, yPercent: 18, duration: 2.2, ease: 'expo.out' }, 0.2)
          .from(q('[data-fade]'), { y: 26, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.35)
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

        // scroll exit: the two words of the name drift apart, the intro lifts away
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
          .to(q('[data-word-1]'), { xPercent: -14, ease: 'none' }, 0)
          .to(q('[data-word-2]'), { xPercent: 14, ease: 'none' }, 0)
          .to(q('[data-top]'), { y: -80, opacity: 0, ease: 'none' }, 0)
        return () => {
          intro.current = null
        }
      })
    },
    { scope: root },
  )

  useEffect(() => {
    readyRef.current = ready
    if (ready) intro.current?.play()
  }, [ready])

  return (
    <section ref={root} id="home" aria-label="Introduction" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      {/* dotted texture + particle terrain */}
      <div className="dots dots-fade pointer-events-none absolute inset-0 -z-20" aria-hidden="true" />
      <div data-wave className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[46%] sm:h-[52%]">
        <ParticleWave className="h-full w-full" />
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-bg to-transparent" />
      </div>

      <div className="container-x flex flex-1 flex-col pt-[calc(var(--nav-h)+1.5rem)] lg:pt-[calc(var(--nav-h)+2.5rem)]">
        {/* --------------------------------------------------------- intro row */}
        <div data-top className="grid items-start gap-10 md:grid-cols-12 md:gap-8">
          <div className="order-2 min-w-0 md:order-1 md:col-span-7 lg:col-span-6">
            <p data-fade className="inline-flex items-center gap-2.5 rounded-full border border-line bg-bg/70 px-3.5 py-1.5 text-[0.8rem] text-muted backdrop-blur-md">
              <span className="pulse-dot size-1.5 rounded-full bg-accent" aria-hidden="true" />
              Available for freelance projects
              <span className="hidden text-dim sm:inline" aria-hidden="true">·</span>
              <span className="hidden font-mono text-[0.72rem] sm:inline">Karachi {time}</span>
            </p>

            <p data-fade className="mt-6 text-[clamp(1.45rem,1rem+1.6vw,2.35rem)] font-medium leading-[1.12] tracking-[-0.03em]">
              <span className="font-serif font-normal italic text-accent-ink">Hello, I’m Hamza</span> — a MERN Stack Developer{' '}
              <span className="text-muted">building scalable, modern and user-focused web experiences.</span>
            </p>

            <p data-fade className="mt-5 text-[clamp(1.05rem,0.95rem+0.4vw,1.25rem)] font-medium tracking-[-0.01em]">
              <span className="sr-only">I build {BUILDS.slice(0, -1).join(', ')} and {BUILDS.at(-1)}.</span>
              <span aria-hidden="true" className="inline-flex flex-wrap items-baseline gap-x-[0.35em]">
                <span className="text-muted">I build</span>
                <span className="relative inline-grid overflow-clip pb-[0.2em] align-bottom text-fg">
                  {BUILDS.map((w, i) => (
                    <span
                      key={w}
                      data-word
                      className="col-start-1 row-start-1 whitespace-nowrap underline decoration-accent decoration-2 underline-offset-[6px]"
                      style={i ? { opacity: 0 } : undefined}
                    >
                      {w}
                    </span>
                  ))}
                </span>
              </span>
            </p>

            <div data-fade className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center">
              <a href={sectionHref('contact')} onClick={anchorClick('contact')} className="btn btn-primary !rounded-full !pl-6 !pr-2">
                <RollText text="Start a project" />
                <span className="grid size-8 place-items-center rounded-full bg-on-accent/15">
                  <ArrowRight size={16} className="i-arrow-right" aria-hidden="true" />
                </span>
              </a>
              <a href={sectionHref('projects')} onClick={anchorClick('projects')} className="btn btn-ghost !rounded-full">
                <RollText text="See the work" />
                <ArrowDown size={16} className="i-arrow-down" aria-hidden="true" />
              </a>
            </div>

            <div data-fade className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href={profile.resume.href}
                download={profile.resume.fileName}
                className="group inline-flex min-h-11 items-center gap-2.5 border-b border-line-strong pb-0.5 text-[0.92rem] font-medium text-fg transition-colors hover:border-accent hover:text-accent-ink"
              >
                <Download size={16} className="i-arrow-down" aria-hidden="true" />
                <RollText text="Download CV" />
                <span className="meta !text-[0.7rem]" aria-hidden="true">PDF</span>
              </a>
              <a
                href={profile.resume.href}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center text-[0.88rem] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg"
              >
                View in browser
                <span className="sr-only"> (opens PDF in a new tab)</span>
              </a>
            </div>
          </div>

          {/* portrait inside a tumbling dotted ring */}
          <div className="order-1 flex justify-center md:order-2 md:col-span-5 md:justify-end lg:col-span-6">
            <div className="relative grid aspect-square w-[min(15rem,60vw)] place-items-center sm:w-[19rem] lg:w-[24rem] xl:w-[26rem]">
              <div data-ring className="pointer-events-none absolute -inset-[22%]" aria-hidden="true">
                <ParticleRing className="h-full w-full" />
              </div>
              <div data-portrait className="elev-portrait relative aspect-[4/5] w-[62%] overflow-hidden rounded-full border border-line-strong bg-bg-2">
                <img
                  src={profile.photo.src}
                  srcSet={`${profile.photo.src480} 480w, ${profile.photo.src} 960w`}
                  sizes="(min-width: 1280px) 260px, (min-width: 1024px) 240px, (min-width: 640px) 190px, 40vw"
                  width={profile.photo.width}
                  height={profile.photo.height}
                  alt={profile.photo.alt}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_14%]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* --------------------------------------------------------- the name */}
        <h1 className="mt-auto pb-[clamp(2.5rem,6vw,5rem)] pt-10">
          <span className="sr-only">
            {profile.name}, {profile.title}
          </span>
          <span
            data-name
            className="block select-none whitespace-nowrap text-center text-[clamp(3.6rem,24vw,8rem)] font-semibold uppercase leading-[0.82] tracking-[-0.06em] sm:text-[clamp(4rem,13vw,12rem)]"
          >
            <span data-word-1 className="inline-block">
              <SplitText text="Hamza" by="chars" />
            </span>
            <span className="block sm:inline"> </span>
            <span data-word-2 className="inline-block">
              <SplitText text="Khan" by="chars" />
            </span>
          </span>
          <span data-fade className="mt-5 flex items-center justify-between gap-4 font-mono text-[0.72rem] uppercase tracking-[0.2em] text-muted sm:text-[0.78rem]">
            <span className="text-accent-ink">{profile.title}</span>
            <span className="hidden sm:inline">{profile.location} — GMT+5</span>
          </span>
        </h1>
      </div>

      {/* identity marquee */}
      <div data-marquee className="border-y border-line bg-bg/60 py-4 backdrop-blur-sm sm:py-5">
        <Marquee speed={55}>
          {MARQUEE.map((t, i) => (
            <span key={t} className="flex items-center">
              <span
                className={
                  i % 2
                    ? 'px-6 font-serif text-[clamp(1.6rem,1rem+2.4vw,3.1rem)] italic leading-none text-muted sm:px-9'
                    : 'px-6 text-[clamp(1.45rem,0.9rem+2.2vw,2.9rem)] font-semibold uppercase leading-none tracking-[-0.03em] sm:px-9'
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

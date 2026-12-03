import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import Link from '../router/Link.jsx'
import NotFound from './NotFound.jsx'
import TechIcon from '../components/TechIcon.jsx'
import RollText from '../components/RollText.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Reveal from '../components/Reveal.jsx'
import { RevealText, SplitText } from '../components/SplitText.jsx'
import { ProjectImage, workHref } from '../sections/Projects.jsx'
import { projects } from '../data/projects.js'
import { profile } from '../data/profile.js'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { getNavAction } from '../router/router.js'

/** technology label (as written in projects.js) → simple-icons key in TechIcon */
const ICON = {
  'React.js': 'react',
  'Node.js': 'node',
  'Express.js': 'express',
  MongoDB: 'mongodb',
  MySQL: 'mysql',
  'Tailwind CSS': 'tailwind',
  HTML5: 'html5',
  CSS3: 'css',
  JavaScript: 'javascript',
}
const num = (i) => String(i + 1).padStart(2, '0')

/** Per-page title, description and canonical; restored to the home values on leave. */
function usePageMeta(project) {
  useEffect(() => {
    const desc = document.querySelector('meta[name="description"]')
    const canon = document.querySelector('link[rel="canonical"]')
    const prev = { title: document.title, desc: desc?.content, canon: canon?.href }
    document.title = `${project.title} — Case study | ${profile.name}`
    desc?.setAttribute('content', project.description)
    if (canon) canon.href = new URL(workHref(project), canon.href).href
    return () => {
      document.title = prev.title
      if (desc && prev.desc) desc.setAttribute('content', prev.desc)
      if (canon && prev.canon) canon.href = prev.canon
    }
  }, [project])
}

function CaseStudyPage({ project, index, ready }) {
  const root = useRef(null)
  const heading = useRef(null)
  const intro = useRef(null)
  const readyRef = useRef(ready)
  const prev = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const { links = {} } = project
  usePageMeta(project)

  // arriving via a link: move focus to the page heading so screen readers announce the new page
  useEffect(() => {
    if (getNavAction() !== 'load') heading.current?.focus({ preventScroll: true })
  }, [])

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        tl.from(q('[data-title] .split-item'), { yPercent: 115, duration: 1.3, stagger: 0.03 }, 0.1)
          .from(q('[data-intro]'), { y: 26, opacity: 0, duration: 1, stagger: 0.07 }, 0.35)
          .fromTo(q('[data-hero-media]'), { clipPath: 'inset(18% 10% 0% 10% round 1.5rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 1rem)', duration: 1.6, ease: 'power4.inOut' }, 0.3)
          .from(q('[data-hero-media] img'), { scale: 1.3, duration: 2, ease: 'expo.out' }, 0.3)
        intro.current = tl
        if (readyRef.current) tl.play()

        // the hero image keeps drifting slower than the page
        gsap.to(q('[data-hero-media] img'), {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: q('[data-hero-media]')[0], start: 'top top', end: 'bottom top', scrub: true },
        })
        // next-project title assembles as the page ends
        gsap.fromTo(
          q('[data-next] .split-item'),
          { yPercent: 110 },
          { yPercent: 0, ease: 'none', stagger: 0.03, scrollTrigger: { trigger: q('[data-next]')[0], start: 'top bottom', end: 'top 55%', scrub: 0.5 } },
        )
      })
    },
    { scope: root },
  )

  useEffect(() => {
    readyRef.current = ready
    if (ready) intro.current?.play()
  }, [ready])

  return (
    <article ref={root} aria-labelledby="case-title">
      {/* ------------------------------------------------ header */}
      <header className="container-x pt-[calc(var(--nav-h)+2.5rem)] sm:pt-[calc(var(--nav-h)+4rem)]">
        <div data-intro className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/#projects" title="Selected work" className="group inline-flex min-h-11 items-center gap-2 text-[0.9rem] text-muted transition-colors hover:text-fg">
            <ArrowLeft size={16} className="transition-transform duration-500 ease-out-expo group-hover:-translate-x-1" aria-hidden="true" />
            <RollText text="All work" />
          </Link>
          <p className="meta">
            Case study <span className="text-accent">{num(index)}</span> / {num(projects.length - 1)}
          </p>
        </div>

        <h1 id="case-title" ref={heading} tabIndex={-1} data-title className="mt-10 text-[clamp(2.75rem,1rem+6.5vw,8rem)] font-semibold leading-[0.92] tracking-[-0.055em] sm:mt-14">
          <span className="sr-only">{project.title}</span>
          <SplitText text={project.title} by="chars" />
        </h1>

        <div className="mt-10 grid gap-8 border-t border-line pt-8 sm:mt-14 md:grid-cols-12">
          <p data-intro className="lead !text-fg md:col-span-7">
            {project.description}
          </p>
          <dl data-intro className="grid gap-5 text-[0.92rem] md:col-span-4 md:col-start-9">
            <div>
              <dt className="eyebrow">Type</dt>
              <dd className="mt-1.5">{project.category}</dd>
            </div>
            {project.context && (
              <div>
                <dt className="eyebrow">Context</dt>
                <dd className="mt-1.5 text-muted">{project.context}</dd>
              </div>
            )}
            {(links.live || links.github) && (
              <div>
                <dt className="eyebrow">Links</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {links.live && (
                    <a href={links.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary !min-h-11 !rounded-full !px-4">
                      Live Demo <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                  {links.github && (
                    <a href={links.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-11 !rounded-full !px-4">
                      GitHub <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      {/* ------------------------------------------------ hero image */}
      <div className="container-x mt-14 sm:mt-20">
        <div data-hero-media className="overflow-hidden rounded-[1rem] border border-line-strong bg-bg-2 elev-deep">
          <ProjectImage project={project} loading="eager" sizes="(min-width: 1280px) 74rem, 100vw" className="block h-auto w-full will-change-transform" />
        </div>
      </div>

      {/* ------------------------------------------------ details */}
      <div className="container-x section grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" aria-hidden="true" />
            What it does
          </p>
          <RevealText as="h2" text={[['Key '], ['features', 'font-serif font-normal italic text-accent']]} className="h2 mt-6" />
        </div>
        <ol className="lg:col-span-8">
          {project.features.map((f, i) => (
            <Reveal as="li" key={f} delay={i * 70} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-t border-line py-7 last:border-b sm:grid-cols-[5rem_minmax(0,1fr)]">
              <span className="font-mono text-[0.85rem] text-accent">{num(i)}</span>
              <span className="text-[clamp(1.1rem,0.95rem+0.6vw,1.45rem)] leading-snug tracking-[-0.01em]">{f}</span>
            </Reveal>
          ))}
        </ol>

        <div className="lg:col-span-4">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" aria-hidden="true" />
            Built with
          </p>
          <RevealText as="h2" text={[['The '], ['stack', 'font-serif font-normal italic text-accent']]} className="h2 mt-6" />
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
          {project.technologies.map((t, i) => (
            <Reveal as="li" key={t} delay={i * 60} className="flex items-center gap-4 rounded-xl border border-line bg-fg/[0.02] p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-fg/[0.05] text-fg" aria-hidden="true">
                {ICON[t] ? <TechIcon name={ICON[t]} size={22} /> : <span className="font-mono text-[0.75rem]">{t.slice(0, 2)}</span>}
              </span>
              <span className="font-medium tracking-tight">{t}</span>
            </Reveal>
          ))}
        </ul>
      </div>

      {/* ------------------------------------------------ prev / next */}
      <nav aria-label="More projects" className="border-t border-line">
        <div className="container-x py-16 sm:py-24">
          <div className="flex items-center justify-between gap-4">
            <Link to={workHref(prev)} title={prev.title} className="group inline-flex min-h-11 items-center gap-2 text-[0.9rem] text-muted hover:text-fg">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>
                <span className="sr-only">Previous project: </span>
                <RollText text={prev.title} />
              </span>
            </Link>
            <p className="eyebrow">Next project</p>
          </div>
          <Link
            to={workHref(next)}
            title={next.title}
            data-cursor="view"
            data-cursor-label="Next"
            className="group mt-10 grid items-end gap-8 md:grid-cols-12"
          >
            <span data-next className="block text-[clamp(2.5rem,1rem+6vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.055em] md:col-span-8">
              <span className="sr-only">Next project: {next.title}</span>
              <SplitText text={next.title} by="chars" />
            </span>
            <span className="block overflow-hidden rounded-xl border border-line-strong md:col-span-4">
              <ProjectImage project={next} alt="" sizes="(min-width: 768px) 30vw, 100vw" className="block h-auto w-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]" />
            </span>
          </Link>
          <div className="mt-12 flex justify-center">
            <Magnetic as={Link} to="/#contact" title="Contact" className="btn btn-primary !rounded-full">
              <RollText text="Start a conversation" />
              <ArrowUpRight size={17} aria-hidden="true" />
            </Magnetic>
          </div>
        </div>
      </nav>
    </article>
  )
}

export default function CaseStudy({ slug, ready }) {
  const index = projects.findIndex((p) => p.id === slug)
  if (index === -1) return <NotFound />
  return <CaseStudyPage key={slug} project={projects[index]} index={index} ready={ready} />
}

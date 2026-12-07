import { useCallback, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from '../router/Link.jsx'
import RollText from '../components/RollText.jsx'
import { SplitText } from '../components/SplitText.jsx'
import CurvedRing from '../components/CurvedRing.jsx'
import { projects } from '../data/projects.js'
import { gsap, useGSAP } from '../motion/gsap.js'
import { transitionTo } from '../router/transition.js'
import { prefersReducedMotion } from '../utils/scroll.js'

export const workHref = (p) => `/work/${p.id}`
const num = (i) => String(i + 1).padStart(2, '0')
const total = projects.length

export function ProjectImage({ project, sizes = '100vw', className, loading = 'lazy', alt }) {
  const img = project.image
  return (
    <img
      src={img.src}
      srcSet={`${img.src960} 960w, ${img.src} ${img.width}w`}
      sizes={sizes}
      width={img.width}
      height={img.height}
      alt={alt ?? project.visualAlt}
      loading={loading}
      decoding="async"
      draggable="false"
      className={className}
    />
  )
}

/** A screenshot face for the ring: cover-fit, anchored to the top. */
function ScreenFace({ project, W }) {
  const dpr = typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  const url = W * dpr <= 960 ? project.image.src960 : project.image.src
  return <span className="block size-full bg-bg-3 bg-cover bg-top bg-no-repeat" style={{ backgroundImage: `url(${url})` }} />
}

/**
 * Selected work — screens curved like glass panels orbiting a ring around the headline
 * (after miscstudio.nl). Drag / swipe, arrow buttons or ← → to spin; click the front screen
 * to open its case study.
 */
export default function Projects() {
  const root = useRef(null)
  const ring = useRef(null)
  const [index, setIndex] = useState(0)
  const project = projects[index]
  const { links = {} } = project
  const go = (dir) => ring.current?.go(dir)

  const renderFace = useCallback((p, _i, _active, geo) => <ScreenFace project={p} W={geo.W} />, [])
  const open = useCallback((i) => transitionTo(workHref(projects[i]), { title: projects[i].title }), [])

  // project title rolls in on each change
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
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative isolate overflow-hidden border-t border-line py-[clamp(4rem,2.5rem+6vw,7rem)]">
      <div className="dots dots-fade pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      <div className="container-x">
        <div className="flex items-center justify-between gap-4">
          <h2 id="projects-title" className="eyebrow flex items-center gap-3">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            04 — Selected work
          </h2>
          <p className="font-mono text-[0.85rem] tabular-nums text-muted" aria-hidden="true">
            <span className="text-fg">{num(index)}</span> / {num(total - 1)}
          </p>
        </div>
      </div>

      <div role="region" aria-roledescription="carousel" aria-label="Selected projects" onKeyDown={onKeyDown} className="relative">
        <CurvedRing
          ref={ring}
          items={projects}
          renderFace={renderFace}
          onIndexChange={setIndex}
          onFrontClick={open}
          className="mt-2 h-[clamp(22rem,64vw,48rem)]"
          backdrop={
            <p className="whitespace-nowrap text-center text-[clamp(3.5rem,0.5rem+15vw,19rem)] font-semibold leading-[0.84] tracking-[-0.055em] text-fg">
              <span className="block -translate-x-[6%]">Things I’ve</span>
              <span className="block translate-x-[30%] font-serif font-normal italic tracking-[-0.02em] text-accent">built.</span>
            </p>
          }
        />

        {/* info + controls */}
        <div className="container-x relative z-10 mt-6 grid items-end gap-6 md:grid-cols-12">
          <div data-info className="min-w-0 md:col-span-7" key={project.id}>
            <h3 className="text-[clamp(1.7rem,1.2rem+1.8vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
              <span className="sr-only">{project.title}</span>
              <SplitText text={project.title} by="words" />
            </h3>
            <p data-info-fade className="mt-2 text-[0.92rem] text-muted">
              {project.category} <span className="text-dim">·</span> {project.technologies.slice(0, 3).join(', ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-5 md:justify-end">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous project"
              className="grid size-12 place-items-center rounded-full bg-bg text-fg shadow-[0_6px_24px_-8px_rgb(0_0_0/0.35)] ring-1 ring-line-strong transition-[background-color,color] duration-300 hover:bg-fg hover:text-bg"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next project"
              className="grid size-12 place-items-center rounded-full bg-bg text-fg shadow-[0_6px_24px_-8px_rgb(0_0_0/0.35)] ring-1 ring-line-strong transition-[background-color,color] duration-300 hover:bg-fg hover:text-bg"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <Link to={workHref(project)} title={project.title} className="btn btn-primary !rounded-full !pl-6 !pr-2">
              <RollText text="View case study" />
              <span className="sr-only">: {project.title}</span>
              <span className="grid size-8 place-items-center rounded-full bg-on-accent text-accent">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
            {(links.live || links.github) && (
              <span className="flex w-full gap-3 md:justify-end">
                {links.live && (
                  <a href={links.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-11 !rounded-full !px-4">
                    Live Demo <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                {links.github && (
                  <a href={links.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-11 !rounded-full !px-4">
                    GitHub <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </span>
            )}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          Project {index + 1} of {total}: {project.title}
        </p>
      </div>
    </section>
  )
}

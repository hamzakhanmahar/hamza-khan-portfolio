import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import Link from '../router/Link.jsx'
import { projects } from '../data/projects.js'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { cn } from '../utils/cn.js'

export const workHref = (p) => `/work/${p.id}`
const num = (i) => String(i + 1).padStart(2, '0')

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

/* -------------------------------------------------------------------------------------------
   Desktop: editorial index. A floating preview trails the cursor (lagging, leaning with the
   pointer's velocity) and wipes to the hovered project's image. Keyboard focus shows it too.
-------------------------------------------------------------------------------------------- */
function ProjectIndex() {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.desk, () => {
        const list = root.current
        const preview = list.querySelector('[data-preview]')
        const frames = [...preview.querySelectorAll('[data-frame]')]
        const rows = [...list.querySelectorAll('[data-row]')]
        gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0.4, autoAlpha: 0 })
        const xTo = gsap.quickTo(preview, 'x', { duration: 0.7, ease: 'power3' })
        const yTo = gsap.quickTo(preview, 'y', { duration: 0.7, ease: 'power3' })
        const rTo = gsap.quickTo(preview, 'rotation', { duration: 0.9, ease: 'power3' })
        let lastX = 0
        let active = -1
        let z = 1
        let settle = 0

        const show = (i) => {
          if (i === active) return
          active = i
          const frame = frames[i]
          gsap.set(frame, { zIndex: ++z })
          gsap.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power4.out', overwrite: true })
          gsap.fromTo(frame.firstElementChild, { scale: 1.35 }, { scale: 1, duration: 1.1, ease: 'expo.out', overwrite: true })
        }
        const open = () => gsap.to(preview, { scale: 1, autoAlpha: 1, duration: 0.55, ease: 'expo.out', overwrite: 'auto' })
        const close = () => {
          active = -1
          gsap.to(preview, { scale: 0.4, autoAlpha: 0, duration: 0.4, ease: 'power3.in', overwrite: 'auto' })
        }
        const move = (e) => {
          xTo(e.clientX)
          yTo(e.clientY)
          rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.55))
          lastX = e.clientX
          clearTimeout(settle)
          settle = setTimeout(() => rTo(0), 90)
        }
        const enterRow = (e) => {
          show(Number(e.currentTarget.dataset.row))
          open()
        }
        const focusRow = (e) => {
          const r = e.currentTarget.getBoundingClientRect()
          xTo(r.right - r.width * 0.25)
          yTo(r.top + r.height / 2)
          show(Number(e.currentTarget.dataset.row))
          open()
        }
        const blurList = (e) => !list.contains(e.relatedTarget) && close()

        list.addEventListener('pointermove', move)
        list.addEventListener('pointerleave', close)
        list.addEventListener('focusout', blurList)
        rows.forEach((r) => {
          r.addEventListener('pointerenter', enterRow)
          r.addEventListener('focus', focusRow)
        })
        return () => {
          clearTimeout(settle)
          list.removeEventListener('pointermove', move)
          list.removeEventListener('pointerleave', close)
          list.removeEventListener('focusout', blurList)
          rows.forEach((r) => {
            r.removeEventListener('pointerenter', enterRow)
            r.removeEventListener('focus', focusRow)
          })
        }
      })

      // rows rise in as the list enters
      mm.add(MQ.motion, () => {
        gsap.from(root.current.querySelectorAll('[data-row] .split-row'), {
          yPercent: 100,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.07,
          scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative hidden desk:block">
      <ol className="project-list border-t border-line">
        {projects.map((p, i) => (
          <li key={p.id} className="project-row border-b border-line">
            <Link
              to={workHref(p)}
              title={p.title}
              data-row={i}
              data-cursor="view"
              data-cursor-label="Case study"
              className="group block overflow-hidden"
            >
              <span className="split-row grid grid-cols-12 items-center gap-6 py-9 xl:py-11">
                <span className="col-span-1 font-mono text-[0.8rem] text-accent">{num(i)}</span>
                <span className="col-span-6">
                  <h3 className="text-[clamp(2.25rem,1rem+2.6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.045em] transition-[translate,color] duration-700 ease-out-expo group-hover:translate-x-5 group-focus-visible:translate-x-5">
                    {p.title}
                  </h3>
                  {p.featured && <span className="mt-3 inline-block font-serif text-[1.15rem] italic text-accent">Featured project</span>}
                </span>
                <span className="col-span-4 min-w-0">
                  <span className="block text-[0.9rem] leading-snug text-fg/85">{p.category}</span>
                  <span className="meta mt-2 block leading-relaxed">{p.technologies.join(' · ')}</span>
                </span>
                <span className="col-span-1 flex justify-end">
                  <span className="grid size-12 place-items-center rounded-full border border-line-strong transition-[background-color,border-color,color,rotate] duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {/* floating preview (fixed, follows the pointer) */}
      <div
        data-preview
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-30 aspect-[16/10] w-[clamp(18rem,26vw,27rem)] overflow-hidden rounded-xl border border-line-strong bg-bg-2 elev-deep"
      >
        {projects.map((p) => (
          <div key={p.id} data-frame className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(100% 0% 0% 0%)' }}>
            <ProjectImage project={p} sizes="27rem" alt="" className="h-full w-full object-cover object-top" />
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------
   Desktop: pinned horizontal gallery. Panels travel past like screens on a curved wall —
   each turns in 3D as it crosses the viewport while its image drifts inside the frame.
-------------------------------------------------------------------------------------------- */
function ProjectGallery() {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.desk, () => {
        const viewport = root.current.querySelector('[data-viewport]')
        viewport.classList.add('gallery-on')
        const distance = () => track.current.scrollWidth - viewport.clientWidth
        const slide = gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        root.current.querySelectorAll('[data-gpanel]').forEach((panel) => {
          const st = { trigger: panel, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true }
          gsap.fromTo(panel, { rotationY: -16, scale: 0.9 }, { rotationY: 16, scale: 0.9, ease: 'none', scrollTrigger: st })
          gsap.fromTo(panel.querySelector('[data-gimg]'), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: st })
        })
        return () => viewport.classList.remove('gallery-on')
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative hidden overflow-hidden desk:block" aria-label="Project gallery" role="region">
      <div className="flex min-h-[100svh] flex-col justify-center py-16">
        <div className="container-x mb-10 flex items-end justify-between gap-6">
          <p className="font-serif text-[clamp(2rem,1rem+2vw,3.25rem)] italic leading-none">Up close.</p>
          <p className="meta">Scroll to browse — {String(projects.length).padStart(2, '0')} projects</p>
        </div>
        <div data-viewport className="gallery-viewport overflow-x-auto [perspective:1800px]">
          <div ref={track} className="flex w-max gap-[4vw] px-[max(1.25rem,calc((100vw-80rem)/2+3rem))]">
            {projects.map((p, i) => (
              <Link
                key={p.id}
                to={workHref(p)}
                title={p.title}
                data-gpanel
                data-cursor="view"
                data-cursor-label="Open"
                className="group block w-[min(58vw,62rem)] shrink-0 [transform-style:preserve-3d]"
              >
                <span className="block aspect-[16/9] overflow-hidden rounded-2xl border border-line-strong bg-bg-2 elev-deep">
                  <span data-gimg className="block h-full w-[116%] -translate-x-[7%]">
                    <ProjectImage project={p} sizes="62vw" alt="" className="h-full w-full object-cover object-top transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.04]" />
                  </span>
                </span>
                <span className="mt-5 flex items-baseline justify-between gap-6">
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[0.8rem] text-accent">{num(i)}</span>
                    <span className="text-[clamp(1.25rem,0.9rem+0.9vw,1.9rem)] font-semibold tracking-[-0.03em]">{p.title}</span>
                  </span>
                  <span className="meta hidden xl:block">{p.category}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------
   Touch / small screens: stacked cards — no hover needed. Images open up as they scroll in.
-------------------------------------------------------------------------------------------- */
function ProjectCards() {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.touch, () => {
        root.current.querySelectorAll('[data-card-media]').forEach((media) => {
          const st = { trigger: media, start: 'top 92%', end: 'top 45%', scrub: true }
          gsap.fromTo(media, { clipPath: 'inset(10% 8% 10% 8% round 1.25rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 0.9rem)', ease: 'none', scrollTrigger: st })
          gsap.fromTo(media.firstElementChild, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: st })
        })
      })
    },
    { scope: root },
  )

  return (
    <ol ref={root} className="grid gap-20 sm:gap-24 desk:hidden">
      {projects.map((p, i) => {
        const { links = {} } = p
        return (
          <li key={p.id}>
            <article aria-labelledby={`${p.id}-t`}>
              <Link to={workHref(p)} title={p.title} className="block" tabIndex={-1} aria-hidden="true">
                <div data-card-media className="overflow-hidden rounded-[0.9rem] border border-line-strong bg-bg-2 elev-deep">
                  <ProjectImage project={p} sizes="(min-width: 1024px) 80rem, 100vw" alt="" className="block h-auto w-full" />
                </div>
              </Link>
              <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-mono text-[0.8rem] text-accent">{num(i)}</span>
                <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
                <span className="eyebrow">{p.featured ? 'Featured project' : 'Project'}</span>
              </div>
              <h3 id={`${p.id}-t`} className="h3 mt-4">
                {p.title}
              </h3>
              <p className="mt-3 font-mono text-[0.78rem] uppercase leading-relaxed tracking-[0.08em] text-muted">{p.category}</p>
              <p className="mt-5 text-[1.02rem] leading-relaxed text-fg/90">{p.description}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${p.title} technology stack`}>
                {p.technologies.map((t) => (
                  <li key={t} className="tag">{t}</li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={workHref(p)} title={p.title} className="btn btn-primary !rounded-full">
                  Read case study <span className="sr-only">: {p.title}</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
                {links.live && (
                  <a href={links.live} target="_blank" rel="noopener noreferrer" className={cn('btn btn-ghost !rounded-full')}>
                    Live Demo <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
                {links.github && (
                  <a href={links.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !rounded-full">
                    GitHub <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          </li>
        )
      })}
    </ol>
  )
}

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="section border-t border-line !pb-0">
      <div className="container-x">
        <SectionHeader index="04" label="Selected Work" title="Things I’ve built." id="projects-title">
          <p className="text-muted">
            {projects.length} projects from my CV. <span className="hidden desk:inline">Hover to preview, click for the case study.</span>
          </p>
        </SectionHeader>
        <ProjectIndex />
        <div className="pb-[clamp(5rem,3rem+9vw,9.5rem)] desk:pb-0">
          <ProjectCards />
        </div>
      </div>
      <ProjectGallery />
    </section>
  )
}

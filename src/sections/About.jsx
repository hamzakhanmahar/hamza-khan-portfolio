import { Code2, Layers, MonitorSmartphone, Sprout } from 'lucide-react'
import { useRef } from 'react'
import SectionHeader from '../components/SectionHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import { SplitText } from '../components/SplitText.jsx'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../motion/gsap.js'

const principles = [
  {
    icon: Layers,
    title: 'Full-stack thinking',
    text: 'From MongoDB schemas and REST endpoints to the React interface people actually touch.',
  },
  {
    icon: Code2,
    title: 'Clean, maintainable code',
    text: 'Readable, scalable code that the next developer, or future me, can build on.',
  },
  {
    icon: MonitorSmartphone,
    title: 'User-focused interfaces',
    text: 'Responsive layouts and clear UI that work on every screen size.',
  },
  {
    icon: Sprout,
    title: 'Always learning',
    text: 'Continuously expanding my technical expertise with every project I take on.',
  },
]

/** Technical schematic of the architecture Hamza works with: Client → API → Data. All items come from the CV. */
function StackDiagram() {
  const layers = [
    { tag: 'Client', title: 'React.js', items: ['Tailwind CSS', 'Reusable components', 'Responsive UI'] },
    { tag: 'API', title: 'Node.js + Express.js', items: ['REST endpoints', 'JWT auth', 'Role-based access'] },
    { tag: 'Data', title: 'MongoDB · Mongoose', items: ['Schemas & models', 'MySQL for relational data'] },
  ]
  const links = ['HTTP / JSON', 'Mongoose / SQL']

  return (
    <figure
      className="relative rounded-2xl border border-line bg-bg-2/70 p-5 sm:p-7"
      aria-label="Diagram of the full-stack architecture Hamza builds: React client, Node and Express API, MongoDB data layer"
    >
      <figcaption className="mb-6 flex items-center justify-between gap-3">
        <span className="eyebrow">Fig. 01 — The stack I build</span>
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="size-2 rounded-full bg-line-strong" />
          <i className="size-2 rounded-full bg-line-strong" />
          <i className="size-2 rounded-full bg-accent" />
        </span>
      </figcaption>

      <ol className="flex flex-col">
        {layers.map((l, i) => (
          <li key={l.tag} className="contents">
            <div className="group relative rounded-xl border border-line bg-bg p-4 transition-colors duration-500 hover:border-accent/50 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="text-[1.05rem] font-semibold tracking-tight">{l.title}</p>
                <p className="meta uppercase tracking-[0.18em] !text-accent">{l.tag}</p>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {l.items.map((it) => (
                  <li key={it} className="tag">{it}</li>
                ))}
              </ul>
            </div>

            {links[i] && (
              <div className="relative flex h-14 items-center pl-6 sm:pl-8" aria-hidden="true">
                <span className="absolute left-6 top-0 h-full w-px overflow-hidden bg-line-strong sm:left-8">
                  <span
                    className="absolute left-0 top-0 h-4 w-px bg-accent"
                    style={{ animation: `flow-down 2.6s ${i * 0.9}s ease-in-out infinite` }}
                  />
                </span>
                <span className="meta ml-6 uppercase tracking-[0.16em]">{links[i]}</span>
              </div>
            )}
          </li>
        ))}
      </ol>
    </figure>
  )
}

const LEAD =
  'I’m Hamza, a Full-Stack Developer. I build modern, scalable web applications using MongoDB, Express.js, React.js, and Node.js — working across both backend systems and frontend experiences.'

export default function About() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // the lead statement "lights up" word by word as it scrolls through the viewport
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          q('[data-scrub] .split-item'),
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: q('[data-scrub]')[0], start: 'top 82%', end: 'bottom 48%', scrub: true },
          },
        )
      })

      // Desktop: the four principles become a pinned dial — the number turns while each
      // principle rises through the centre, sharp in focus and blurred as it moves away.
      mm.add(MQ.desk, () => {
        const wrap = q('[data-dial]')[0]
        const stageEl = q('.dial-stage')[0]
        const items = q('.dial-item')
        const nums = q('[data-dial-nums]')[0]
        const bar = q('[data-dial-bar]')[0]
        wrap.classList.add('dial-on')
        const n = items.length
        const spacing = Math.min(window.innerHeight * 0.26, 240)
        const set = items.map((el) => ({
          y: gsap.quickSetter(el, 'y', 'px'),
          o: gsap.quickSetter(el, 'opacity'),
          s: gsap.quickSetter(el, 'scale'),
          f: gsap.quickSetter(el, 'filter'),
        }))
        const setNum = gsap.quickSetter(nums, 'yPercent')
        const render = (p) => {
          const pos = p * (n - 1)
          set.forEach((s, i) => {
            const d = i - pos
            const a = Math.min(Math.abs(d), 1.6)
            s.y(d * spacing)
            s.o(1 - Math.min(Math.abs(d), 1) * 0.82)
            s.s(1 - a * 0.07)
            s.f(`blur(${(a * 5).toFixed(2)}px)`)
          })
          setNum((-pos * 100) / n)
          bar.style.transform = `scaleY(${p})`
        }
        render(0)
        const st = ScrollTrigger.create({
          trigger: stageEl,
          start: 'top top',
          end: () => `+=${(n - 1) * window.innerHeight * 0.65}`,
          pin: true,
          onUpdate: (self) => render(self.progress),
        })
        return () => {
          st.kill()
          wrap.classList.remove('dial-on')
          gsap.set([...items, nums], { clearProps: 'all' })
          bar.style.transform = ''
        }
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="section">
      <div className="container-x">
        <SectionHeader index="01" label="About" title="Building with purpose." id="about-title" />

        <p data-scrub className="max-w-[30ch] text-[clamp(1.6rem,1rem+2.4vw,3.25rem)] font-medium leading-[1.12] tracking-[-0.03em] sm:max-w-[34ch]">
          <span className="sr-only">{LEAD}</span>
          <SplitText
            text={[
              ['I’m Hamza, a '],
              ['Full-Stack Developer.', 'font-serif font-normal italic text-accent'],
              [' I build modern, scalable web applications using MongoDB, Express.js, React.js, and Node.js — working across both backend systems and frontend experiences.'],
            ]}
          />
        </p>

        <div className="mt-16 grid gap-14 sm:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 space-y-6 lg:col-span-6">
            <Reveal>
              <p className="lead">
                I develop full-stack applications with a focus on clean architecture, reliable REST APIs, secure
                authentication, maintainable code, and responsive interfaces. My experience includes building
                platforms such as She Commerce and other web applications across different business needs.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <p className="text-muted">
                I care about writing clean and maintainable code, solving problems thoughtfully, and building
                interfaces that are clear, responsive, and easy to use. I studied Computer Science at the University
                of Sindh and continue to strengthen my skills through real-world projects and continuous learning.
              </p>
            </Reveal>
          </div>

          <Reveal variant="scale" delay={120} className="min-w-0 lg:col-span-6">
            <StackDiagram />
          </Reveal>
        </div>
      </div>

      {/* How I work — pinned dial on desktop, a simple grid everywhere else */}
      <div data-dial className="container-x mt-20 sm:mt-28">
        <div className="dial-stage">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-4">
              <p className="eyebrow flex items-center gap-3">
                <span className="h-px w-8 bg-accent" aria-hidden="true" />
                How I work
              </p>
              <div className="dial-num mt-6 items-end gap-5" aria-hidden="true">
                <div className="h-[1em] overflow-hidden font-mono text-[clamp(6rem,3rem+7vw,11rem)] font-medium leading-none tracking-[-0.06em] text-accent">
                  <div data-dial-nums>
                    {principles.map((_, i) => (
                      <div key={i} className="h-[1em]">{String(i + 1).padStart(2, '0')}</div>
                    ))}
                  </div>
                </div>
                <div className="mb-3 h-24 w-px bg-line-strong">
                  <div data-dial-bar className="h-full w-full origin-top scale-y-0 bg-accent" />
                </div>
                <p className="meta mb-2">/ {String(principles.length).padStart(2, '0')}</p>
              </div>
            </div>

            <dl className="dial-list grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:col-span-8">
              {principles.map((p, i) => (
                <Reveal key={p.title} delay={i * 70} className="dial-item bg-bg p-5 sm:p-6">
                  <p.icon size={20} className="dial-icon text-accent" strokeWidth={1.6} aria-hidden="true" />
                  <dt className="dial-title mt-4 text-[1rem] font-semibold tracking-tight">{p.title}</dt>
                  <dd className="dial-text mt-1.5 text-[0.92rem] leading-relaxed text-muted">{p.text}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useRef } from 'react'
import { Code, KeyRound, Layers, Network, ShieldCheck, Smartphone } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import Marquee from '../components/Marquee.jsx'
import TechIcon, { brandColors } from '../components/TechIcon.jsx'
import { skillGroups } from '../data/skills.js'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { cn } from '../utils/cn.js'

const lucide = { Code, KeyRound, Layers, Network, ShieldCheck, Smartphone }
const techItems = skillGroups.filter((g) => g.id !== 'architecture').flatMap((g) => g.items)
const conceptItems = skillGroups.find((g) => g.id === 'architecture')?.items ?? []

/** Icon in its brand colour (adjusted per theme where the brand would vanish); concepts use the accent. */
function TechMark({ item, size = 20 }) {
  const Icon = item.icon ? lucide[item.icon] : null
  const brand = item.si ? brandColors(item.si) : { dark: 'var(--accent-ink)', light: 'var(--accent-ink)' }
  return (
    <span
      className="brand-tile grid size-10 shrink-0 place-items-center rounded-[0.7rem] text-[var(--brand)] transition-[scale] duration-500 ease-out-expo group-hover/row:scale-110"
      style={{
        '--brand-d': brand.dark,
        '--brand-l': brand.light,
        background: 'color-mix(in srgb, var(--brand) 12%, transparent)',
        boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--brand) 26%, transparent)',
      }}
      aria-hidden="true"
    >
      {item.si ? <TechIcon name={item.si} size={size} /> : Icon ? <Icon size={size - 2} strokeWidth={1.7} /> : item.mark}
    </span>
  )
}

/** One editorial card per area: number, title, summary, then each technology with its role. */
function SkillCard({ group, index }) {
  return (
    <article
      data-card
      aria-labelledby={`skill-${group.id}`}
      className={cn(
        'group relative flex min-w-0 flex-col overflow-hidden rounded-[1.4rem] border border-line bg-bg p-6 transition-[border-color,translate,box-shadow] duration-500 ease-out-expo sm:p-8',
        'hover:-translate-y-1 hover:border-line-strong hover:shadow-[var(--shadow-card)]',
      )}
    >
      <span className="absolute inset-x-8 top-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out-expo group-hover:scale-x-100" aria-hidden="true" />
      <div className="flex items-start justify-between gap-4">
        <span className="font-mono text-[0.78rem] text-accent-ink">{String(index + 1).padStart(2, '0')}</span>
        <span className="meta">{String(group.items.length).padStart(2, '0')} {group.items.length === 1 ? 'skill' : 'skills'}</span>
      </div>
      <h3 id={`skill-${group.id}`} className="mt-8 text-[clamp(1.6rem,1.2rem+1.2vw,2.25rem)] font-semibold leading-none tracking-[-0.04em]">
        {group.title}
      </h3>
      <p className="mt-3 max-w-[42ch] text-[0.95rem] leading-relaxed text-muted">{group.description}</p>

      <ul className="mt-7 grid border-t border-line">
        {group.items.map((it) => (
          <li data-row key={it.name} className="group/row flex min-w-0 items-center gap-3.5 border-b border-line py-3.5">
            <TechMark item={it} />
            <span className="min-w-0">
              <span className="block text-[0.98rem] font-medium leading-tight tracking-tight">{it.name}</span>
              <span className="mt-0.5 block text-[0.8rem] leading-snug text-dim">{it.note}</span>
            </span>
          </li>
        ))}
      </ul>
    </article>
  )
}

export default function Skills() {
  const root = useRef(null)

  // cards rise in batches; their rows cascade in after them
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root)
        gsap.set(q('[data-card]'), { y: 60, opacity: 0 })
        gsap.set(q('[data-row]'), { x: -16, opacity: 0 })
        ScrollTrigger.batch(q('[data-card]'), {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.1 })
            gsap.to(
              batch.flatMap((c) => [...c.querySelectorAll('[data-row]')]),
              { x: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.04, delay: 0.25 },
            )
          },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="section overflow-hidden border-t border-line bg-bg-2">
      <div className="container-x">
        <SectionHeader index="05" label="Technologies" title="The toolkit." id="skills-title">
          <p className="text-muted">Everything listed here is on my CV. No percentages, just the tools I actually work with.</p>
        </SectionHeader>
      </div>

      {/* dual-direction marquee (decorative: every item is listed in the cards below) */}
      <div className="mb-14 space-y-3 sm:mb-20">
        <Marquee speed={45}>
          {techItems.map((it) => (
            <span key={it.name} className="mx-2 flex items-center gap-3 rounded-full border border-line bg-bg px-5 py-3">
              {it.si && (
                <span className="brand-tile text-[var(--brand)]" style={{ '--brand-d': brandColors(it.si).dark, '--brand-l': brandColors(it.si).light }}>
                  <TechIcon name={it.si} size={22} />
                </span>
              )}
              <span className="whitespace-nowrap text-[clamp(1.1rem,0.9rem+0.8vw,1.6rem)] font-semibold tracking-[-0.02em]">{it.name}</span>
            </span>
          ))}
        </Marquee>
        <Marquee speed={38} reverse>
          {conceptItems.map((it) => (
            <span key={it.name} className="mx-6 flex items-center gap-6">
              <span className="whitespace-nowrap font-serif text-[clamp(1.6rem,1rem+2vw,2.75rem)] italic text-muted">{it.name}</span>
              <span className="size-2 rounded-full bg-accent" />
            </span>
          ))}
        </Marquee>
      </div>

      <div className="container-x">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5">
          {skillGroups.map((g, i) => (
            <SkillCard key={g.id} group={g} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

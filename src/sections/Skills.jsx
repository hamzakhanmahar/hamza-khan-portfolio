import { Code, KeyRound, Layers, Network, ShieldCheck, Smartphone } from 'lucide-react'
import { useRef } from 'react'
import SectionHeader from '../components/SectionHeader.jsx'
import Marquee from '../components/Marquee.jsx'
import TechIcon, { brandColors } from '../components/TechIcon.jsx'
import { skillGroups } from '../data/skills.js'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { cn } from '../utils/cn.js'

const lucide = { Code, KeyRound, Layers, Network, ShieldCheck, Smartphone }

/** One technology in its official brand colour (adjusted per theme where the brand would vanish). */
function Tile({ item }) {
  const Icon = item.icon ? lucide[item.icon] : null
  const brand = item.si ? brandColors(item.si) : { dark: 'var(--accent)', light: 'var(--accent)' }
  return (
    <li
      data-tile
      className="brand-tile group/tile flex min-w-0 items-center gap-3.5 rounded-xl border border-line bg-fg/[0.02] p-3 transition-[translate,border-color,background-color] duration-500 ease-out-expo hover:-translate-y-0.5 hover:border-line-strong hover:bg-fg/[0.04]"
      style={{ '--brand-d': brand.dark, '--brand-l': brand.light }}
    >
      <span
        className="grid size-12 shrink-0 place-items-center rounded-[0.85rem] text-[var(--brand)] transition-[scale] duration-500 ease-out-expo group-hover/tile:scale-105"
        style={{
          background: 'color-mix(in srgb, var(--brand) 13%, transparent)',
          boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--brand) 30%, transparent)',
        }}
        aria-hidden="true"
      >
        {item.si ? <TechIcon name={item.si} size={26} /> : Icon ? <Icon size={22} strokeWidth={1.7} /> : item.mark}
      </span>
      <span className="min-w-0">
        <span className="block text-[0.95rem] font-medium leading-tight tracking-tight">{item.name}</span>
        <span className="mt-0.5 block text-[0.78rem] leading-snug text-dim">{item.note}</span>
      </span>
    </li>
  )
}

const techItems = skillGroups.filter((g) => g.id !== 'architecture').flatMap((g) => g.items)
const conceptItems = skillGroups.find((g) => g.id === 'architecture')?.items ?? []

export default function Skills() {
  const root = useRef(null)

  // groups and tiles cascade in, in batches, as they reach the viewport
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root)
        gsap.set(q('[data-group]'), { y: 50, opacity: 0 })
        gsap.set(q('[data-tile]'), { y: 24, opacity: 0, scale: 0.96 })
        ScrollTrigger.batch(q('[data-group]'), {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08 })
            gsap.to(
              batch.flatMap((g) => [...g.querySelectorAll('[data-tile]')]),
              { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'expo.out', stagger: 0.035, delay: 0.15 },
            )
          },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="section overflow-hidden border-t border-line bg-bg-2/40">
      <div className="container-x">
        <SectionHeader index="05" label="Technologies" title="The toolkit." id="skills-title">
          <p className="text-muted">Everything listed here is on my CV. No percentages, just the tools I actually work with.</p>
        </SectionHeader>
      </div>

      {/* dual-direction technology marquee (decorative: every item is listed in the grid below) */}
      <div className="mb-14 space-y-3 sm:mb-20">
        <Marquee speed={45}>
          {techItems.map((it) => (
            <span key={it.name} className="mx-2 flex items-center gap-3 rounded-full border border-line px-5 py-3">
              {it.si && (
                <span
                  className="brand-tile text-[var(--brand)]"
                  style={{ '--brand-d': brandColors(it.si).dark, '--brand-l': brandColors(it.si).light }}
                >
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
        <div className="grid gap-4 lg:grid-cols-6 lg:items-start lg:gap-5">
          {skillGroups.map((g) => (
            <section
              key={g.id}
              data-group
              aria-labelledby={`skill-${g.id}`}
              className={cn('min-w-0 rounded-2xl border border-line bg-bg p-5 transition-colors duration-500 hover:border-line-strong sm:p-6', g.span)}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 id={`skill-${g.id}`} className="text-[1.05rem] font-semibold tracking-tight">{g.title}</h3>
                <span className="meta">{String(g.items.length).padStart(2, '0')}</span>
              </div>
              <ul className={cn('grid gap-2.5', g.wide ? 'sm:grid-cols-2 lg:grid-cols-3' : g.span === 'lg:col-span-3' ? 'sm:grid-cols-2' : 'grid-cols-1')}>
                {g.items.map((it) => (
                  <Tile key={it.name} item={it} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}

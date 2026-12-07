import { useRef } from 'react'
import { Award, GraduationCap } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import { certifications, education } from '../data/education.js'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'

/** "3.5 / 4.0" → { value: 3.5, scale: '4.0', decimals: 1 } (falls back to plain text if it doesn't parse). */
function parseCgpa(text) {
  const m = /^\s*(\d+(?:\.(\d+))?)\s*\/\s*(\S+)\s*$/.exec(text)
  return m ? { value: Number(m[1]), decimals: m[2]?.length ?? 0, scale: m[3] } : null
}

export default function Education() {
  const root = useRef(null)
  const cgpa = parseCgpa(education.cgpa)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          q('[data-rail]'),
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('[data-timeline]')[0], start: 'top 75%', end: 'bottom 60%', scrub: true } },
        )
        q('[data-node]').forEach((node) =>
          gsap.from(node, { scale: 0, duration: 0.8, ease: 'back.out(2)', scrollTrigger: { trigger: node, start: 'top 75%', once: true } }),
        )
        const counter = q('[data-count]')[0]
        if (counter && cgpa) {
          const v = { n: 0 }
          gsap.to(v, {
            n: cgpa.value,
            duration: 1.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: counter, start: 'top 85%', once: true },
            onUpdate: () => (counter.textContent = v.n.toFixed(cgpa.decimals)),
          })
          counter.textContent = (0).toFixed(cgpa.decimals)
        }
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="section border-t border-line">
      <div className="container-x">
        <SectionHeader index="06" label="Education" title="Where it started." id="education-title" />

        <ol data-timeline className="relative ml-2 sm:ml-3">
          <span className="absolute bottom-0 left-0 top-2 w-px bg-line-strong" aria-hidden="true" />
          <span data-rail className="absolute bottom-0 left-0 top-2 w-px origin-top bg-accent" aria-hidden="true" />

          <li className="relative grid gap-6 pb-16 pl-9 sm:pl-12 lg:grid-cols-12 lg:gap-12 lg:pl-16">
            <span data-node className="absolute left-0 top-2 grid size-[1.1rem] -translate-x-1/2 place-items-center rounded-full border border-accent bg-bg" aria-hidden="true">
              <span className="size-1.5 rounded-full bg-accent" />
            </span>
            <Reveal className="lg:col-span-3">
              <GraduationCap size={24} className="text-accent-ink" strokeWidth={1.5} aria-hidden="true" />
              <p className="mt-4 font-mono text-[0.9rem]">{education.period}</p>
              <p className="tag mt-4">Degree</p>
            </Reveal>
            <Reveal delay={90} className="min-w-0 lg:col-span-6">
              <h3 className="h3">{education.school}</h3>
              <p className="mt-3 max-w-[40ch] text-[1.05rem] text-muted">{education.degree}</p>
            </Reveal>
            <Reveal delay={150} className="lg:col-span-3 lg:text-right">
              <p className="flex items-end gap-3 lg:justify-end">
                {cgpa ? (
                  <>
                    <span className="sr-only">CGPA {education.cgpa}</span>
                    <span aria-hidden="true" className="font-mono text-[clamp(3rem,2rem+3vw,5rem)] font-medium leading-none tracking-[-0.04em]">
                      <span data-count>{cgpa.value.toFixed(cgpa.decimals)}</span>
                      <span className="text-dim">/{cgpa.scale}</span>
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-[clamp(2rem,1.4rem+2.4vw,3.25rem)] font-medium leading-none">{education.cgpa}</span>
                )}
              </p>
              <p className="meta mt-2 uppercase tracking-[0.18em]" aria-hidden="true">CGPA</p>
            </Reveal>
          </li>

          {certifications.map((c) => (
            <li key={c.name} className="relative grid gap-6 pl-9 sm:pl-12 lg:grid-cols-12 lg:gap-12 lg:pl-16">
              <span data-node className="absolute left-0 top-2 grid size-[1.1rem] -translate-x-1/2 place-items-center rounded-full border border-accent bg-bg" aria-hidden="true">
                <span className="size-1.5 rounded-full bg-accent" />
              </span>
              <Reveal className="lg:col-span-3">
                <Award size={24} className="text-accent-ink" strokeWidth={1.5} aria-hidden="true" />
                <p className="tag mt-4">{c.type}</p>
              </Reveal>
              <Reveal delay={90} className="min-w-0 lg:col-span-9">
                <h3 className="h3">{c.name}</h3>
                <p className="mt-3 text-[1.05rem] text-muted">{c.issuer}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

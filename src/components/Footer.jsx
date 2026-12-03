import { useRef } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import Logo from './Logo.jsx'
import RollText from './RollText.jsx'
import Magnetic from './Magnetic.jsx'
import { SplitText } from './SplitText.jsx'
import { navItems, profile, socials } from '../data/profile.js'
import { anchorClick, sectionHref } from '../utils/scroll.js'
import { useLocalTime } from '../hooks/useLocalTime.js'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'

/**
 * Closing scene: the footer content rises out from under the page (curtain reveal) and the
 * oversized name assembles letter by letter as you reach the very end.
 */
export default function Footer() {
  const root = useRef(null)
  const links = socials.filter((s) => s.url)
  const time = useLocalTime(profile.timeZone)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          q('[data-inner]'),
          { yPercent: -35 },
          { yPercent: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } },
        )
        gsap.fromTo(
          q('[data-word] .split-item'),
          { yPercent: 105 },
          {
            yPercent: 0,
            ease: 'none',
            stagger: 0.04,
            scrollTrigger: { trigger: q('[data-word]')[0], start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
          },
        )
      })
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-line bg-bg">
      <div data-inner className="container-x pt-16 sm:pt-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="min-w-0 md:col-span-5">
            <p className="font-serif text-[clamp(2rem,1.2rem+2.4vw,3.25rem)] italic leading-[1.05]">
              Have an idea? <span className="text-accent">Let&rsquo;s build it.</span>
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-6 inline-flex min-h-11 items-center gap-2 break-all text-[clamp(1rem,0.9rem+0.4vw,1.2rem)] font-medium underline decoration-line-strong underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent"
            >
              {profile.email}
            </a>
          </div>

          <nav aria-label="Footer" className="md:col-span-4">
            <p className="eyebrow mb-4">Navigation</p>
            <ul className="grid grid-cols-2 gap-x-6">
              {navItems.map((n) => (
                <li key={n.id}>
                  <a
                    href={sectionHref(n.id)}
                    onClick={anchorClick(n.id)}
                    className="inline-flex min-h-11 items-center text-[0.95rem] text-muted transition-colors hover:text-fg"
                  >
                    <RollText text={n.label} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="eyebrow mb-4">Elsewhere</p>
            <ul>
              <li>
                <a href={profile.whatsapp.href} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] text-muted transition-colors hover:text-fg">
                  <RollText text="WhatsApp" />
                  <ArrowUpRight size={14} aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              {links.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] text-muted transition-colors hover:text-fg">
                    <RollText text={s.label} />
                    <ArrowUpRight size={14} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={profile.resume.href} download={profile.resume.fileName} className="inline-flex min-h-11 items-center text-[0.95rem] text-muted transition-colors hover:text-fg">
                  <RollText text="Download CV" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* closing wordmark */}
        <p data-word className="mt-16 select-none whitespace-nowrap text-center text-[clamp(2.6rem,12.2vw,11.5rem)] font-semibold uppercase leading-[0.8] tracking-[-0.06em] sm:mt-20">
          <SplitText text={profile.name} by="chars" />
        </p>

        <div className="mt-8 flex flex-col gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo size={32} />
            <div className="space-y-0.5">
              <p className="text-[0.85rem] text-muted">© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
              <p className="meta">Karachi, Pakistan · {time} local time</p>
            </div>
          </div>
          <Magnetic
            href={sectionHref('home')}
            onClick={anchorClick('home')}
            className="btn btn-quiet !min-h-11 self-start !rounded-full !px-4 text-[0.85rem] sm:self-auto"
          >
            <RollText text="Back to top" />
            <ArrowUp size={15} aria-hidden="true" />
          </Magnetic>
        </div>
      </div>
    </footer>
  )
}

import { useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Copy, Download, MessageCircle } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import RollText from '../components/RollText.jsx'
import { SplitText } from '../components/SplitText.jsx'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { profile, socials } from '../data/profile.js'
import { useLocalTime } from '../hooks/useLocalTime.js'

/** What the visitor can tick in the form — each maps to a service in services.js. */
const NEEDS = [
  { id: 'web-app', title: 'Web application', text: 'Full-stack, end to end' },
  { id: 'dashboard', title: 'Dashboard', text: 'Data, operations, teams' },
  { id: 'api', title: 'REST API', text: 'Node.js + Express backend' },
  { id: 'ecommerce', title: 'E-commerce', text: 'Products, cart, orders' },
  { id: 'not-sure', title: 'Not sure yet', text: 'Let’s figure it out' },
]

function CopyEmail() {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setDone(true)
      setTimeout(() => setDone(false), 2000)
    } catch {
      /* clipboard blocked: the mailto link beside it still works */
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg"
      aria-label={done ? 'Email address copied' : 'Copy email address'}
    >
      {done ? <Check size={16} className="text-accent-ink" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span className="sr-only" role="status" aria-live="polite">{done ? 'Copied' : ''}</span>
    </button>
  )
}

/** Mailto-based form: no backend, nothing stored. Opens the visitor's email app with the message prefilled. */
function ContactForm() {
  const onSubmit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get('name') || '').trim()
    const email = String(f.get('email') || '').trim()
    const message = String(f.get('message') || '').trim()
    const needs = f.getAll('needs').map(String)
    const subject = `Project inquiry from ${name || 'your portfolio'}`
    const body = `${needs.length ? `Looking for: ${needs.join(', ')}\n\n` : ''}${message}\n\n— ${name}${email ? `\n${email}` : ''}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const field =
    'mt-2 block w-full rounded-xl border border-line bg-bg px-4 py-3.5 text-[1rem] text-fg placeholder:text-dim transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

  return (
    <form onSubmit={onSubmit} className="rounded-[1.6rem] border border-line bg-bg-2 p-5 sm:p-8 lg:p-10" aria-labelledby="form-title">
      <h3 id="form-title" className="text-[1.35rem] font-semibold tracking-tight">Tell me about your idea</h3>
      <p id="form-hint" className="mt-1.5 text-[0.88rem] text-muted">
        This opens your email app with the message ready to send. Nothing is stored on this site.
      </p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="text-[0.85rem] font-medium">Name</label>
          <input id="c-name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={field} />
        </div>
        <div>
          <label htmlFor="c-email" className="text-[0.85rem] font-medium">Email</label>
          <input id="c-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="c-msg" className="text-[0.85rem] font-medium">Message</label>
          <textarea
            id="c-msg"
            name="message"
            required
            rows={4}
            aria-describedby="form-hint"
            placeholder="Tell me a bit about your project…"
            className={`${field} resize-y`}
          />
        </div>
      </div>

      <fieldset className="mt-7">
        <legend className="text-[0.85rem] font-medium">
          What do you need? <span className="font-normal text-muted">(select all that apply)</span>
        </legend>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {NEEDS.map((n) => (
            <label key={n.id} className="choice">
              <input type="checkbox" name="needs" value={n.title} className="sr-only" />
              <span className="flex items-start justify-between gap-2">
                <span className="text-[0.9rem] font-medium leading-tight">{n.title}</span>
                <span className="choice-box" aria-hidden="true">
                  <Check size={12} strokeWidth={3} />
                </span>
              </span>
              <span className="mt-1 block text-[0.76rem] leading-snug text-muted">{n.text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[0.82rem] text-muted">Prefer chat? WhatsApp works too.</p>
        <button type="submit" className="btn btn-primary !rounded-full !pl-6 !pr-2">
          <RollText text="Send message" />
          <span className="grid size-8 place-items-center rounded-full bg-on-accent/15">
            <ArrowRight size={16} className="i-arrow-right" aria-hidden="true" />
          </span>
        </button>
      </div>
    </form>
  )
}

export default function Contact() {
  const links = socials.filter((s) => s.url)
  const root = useRef(null)
  const time = useLocalTime(profile.timeZone)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        // kinetic headline: characters rise and settle, scrubbed by scroll
        gsap.fromTo(
          q('[data-kinetic] .split-item'),
          { yPercent: 110, rotate: 8 },
          {
            yPercent: 0,
            rotate: 0,
            ease: 'none',
            stagger: 0.03,
            scrollTrigger: { trigger: q('[data-kinetic]')[0], start: 'top 92%', end: 'top 50%', scrub: 0.6 },
          },
        )
      })
    },
    { scope: root },
  )

  const row = 'group flex min-h-[4rem] items-center justify-between gap-4 border-b border-line py-3'

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="section relative isolate overflow-hidden border-t border-line">
      <div className="dots dots-fade pointer-events-none absolute inset-0 -z-10 opacity-70" aria-hidden="true" />

      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
        {/* ----------------------------------------------------------- left */}
        <div className="min-w-0 lg:col-span-5">
          <Reveal className="flex items-center gap-4">
            <span className="eyebrow !text-accent-ink">07</span>
            <span className="eyebrow">— Let&rsquo;s connect</span>
          </Reveal>

          <h2 id="contact-title" data-kinetic className="mt-8 text-[clamp(2.75rem,1.4rem+5.4vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
            <span className="sr-only">Have an idea? Let’s build it.</span>
            <span className="block">
              <SplitText text="Have an idea?" by="chars" />
            </span>
            <span className="block">
              <SplitText text={[['Let’s '], ['build', 'font-serif font-normal italic tracking-[-0.02em] text-accent-ink'], [' it.']]} by="chars" />
            </span>
          </h2>

          <Reveal delay={120}>
            <p className="lead mt-7 max-w-[40ch]">
              Whether you need a modern frontend, backend API, full-stack application or complete web experience,
              send it over and let&rsquo;s discuss your idea.
            </p>
          </Reveal>

          {/* who you'll be talking to */}
          <Reveal delay={180} className="mt-9 flex items-center gap-4">
            <img
              src="/images/hamza-khan-square.webp"
              alt=""
              width="56"
              height="56"
              loading="lazy"
              decoding="async"
              className="size-14 rounded-full border border-line-strong object-cover"
            />
            <div className="text-[0.9rem] leading-snug">
              <p className="font-semibold">{profile.name}</p>
              <p className="mt-0.5 flex items-center gap-2 text-muted">
                <span className="pulse-dot size-1.5 rounded-full bg-accent" aria-hidden="true" />
                Available for freelance projects
              </p>
              <p className="meta mt-0.5">
                {profile.location} · {time}
              </p>
            </div>
          </Reveal>

          <Reveal delay={240}>
            <ul className="mt-9 border-t border-line">
              <li className={row}>
                <div className="min-w-0">
                  <p className="meta uppercase tracking-[0.16em]">Email</p>
                  <a href={`mailto:${profile.email}`} className="mt-1 block break-all text-[1.05rem] font-medium tracking-tight transition-colors hover:text-accent-ink">
                    {profile.email}
                  </a>
                </div>
                <CopyEmail />
              </li>
              <li>
                <a
                  href={profile.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat on WhatsApp, ${profile.whatsapp.label}`}
                  className={row}
                >
                  <span className="min-w-0">
                    <span className="meta block uppercase tracking-[0.16em]">WhatsApp</span>
                    <span className="mt-1 block truncate text-[1.05rem] font-medium tracking-tight transition-colors group-hover:text-accent-ink">
                      {profile.whatsapp.label}
                    </span>
                  </span>
                  <MessageCircle size={19} className="shrink-0 text-dim transition-colors group-hover:text-accent-ink" aria-hidden="true" />
                </a>
              </li>
              {links.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={row}>
                    <span className="min-w-0">
                      <span className="meta block uppercase tracking-[0.16em]">{s.label}</span>
                      <span className="mt-1 block truncate text-[1.05rem] font-medium tracking-tight transition-colors group-hover:text-accent-ink">
                        {s.handle}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={19}
                      className="shrink-0 text-dim transition-all duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-ink"
                      aria-hidden="true"
                    />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={300} className="mt-7">
            <a href={profile.resume.href} download={profile.resume.fileName} className="btn btn-quiet !rounded-full">
              <Download size={16} aria-hidden="true" />
              <RollText text="Download CV" />
            </a>
          </Reveal>
        </div>

        {/* ----------------------------------------------------------- right */}
        <Reveal variant="scale" delay={140} className="min-w-0 lg:col-span-7">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  )
}

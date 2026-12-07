import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowRight, Download, Mail } from 'lucide-react'
import Logo from './Logo.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import PaletteSwitch from './PaletteSwitch.jsx'
import RollText from './RollText.jsx'
import { navItems, profile, sections } from '../data/profile.js'
import { useActiveSection, useHideOnScroll, useScrolled } from '../hooks/useScrollState.js'
import { useLocalTime } from '../hooks/useLocalTime.js'
import { anchorClick, goToSection, lockScroll, sectionHref, unlockScroll } from '../utils/scroll.js'
import { cn } from '../utils/cn.js'

const SECTION_IDS = sections.map((s) => s.id)
const NAV_FOR = Object.fromEntries(sections.map((s) => [s.id, s.nav]))
const EASE = [0.76, 0, 0.24, 1]

const focusables = (root) =>
  [...(root?.querySelectorAll('a[href], button:not([disabled])') ?? [])].filter((el) => el.offsetParent !== null)

/** Sliding pill under the active desktop link; measured from the DOM, moved with CSS transforms. */
function useActivePill(listRef, current) {
  const [pill, setPill] = useState({ x: 0, w: 0, on: false })
  const measure = useCallback(() => {
    const a = listRef.current?.querySelector('[aria-current="location"]')
    if (!a) return setPill((p) => ({ ...p, on: false }))
    // the link's <li> is positioned within the <ul>, so its offsetLeft is the pill's x
    setPill({ x: a.parentElement.offsetLeft, w: a.offsetWidth, on: true })
  }, [listRef])
  useLayoutEffect(measure, [measure, current])
  useEffect(() => {
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])
  return pill
}

export default function Navbar({ ready, path }) {
  const isHome = path === '/'
  const scrolled = useScrolled(24)
  const hideOnScroll = useHideOnScroll(160)
  const spy = NAV_FOR[useActiveSection(SECTION_IDS)]
  const current = isHome ? spy : path.startsWith('/work/') ? 'projects' : null
  const [open, setOpen] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const headerRef = useRef(null)
  const listRef = useRef(null)
  const toggleRef = useRef(null)
  const menuRef = useRef(null)
  const time = useLocalTime(profile.timeZone)
  const pill = useActivePill(listRef, current)

  const close = useCallback(() => setOpen(false), [])

  // lock scroll + ESC to close + focus trap (header controls + menu) while the mobile menu is open
  useEffect(() => {
    if (!open) return
    lockScroll()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
      if (e.key === 'Tab') {
        const f = [...focusables(headerRef.current), ...focusables(menuRef.current)]
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    // close automatically if the viewport grows past the mobile breakpoint
    const mq = window.matchMedia('(min-width: 1024px)')
    const onMq = () => mq.matches && setOpen(false)
    mq.addEventListener('change', onMq)
    return () => {
      unlockScroll()
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  useEffect(() => setOpen(false), [path])

  const hidden = hideOnScroll && !open && !focusWithin

  return (
    <>
      <header
        ref={headerRef}
        data-hidden={hidden}
        onFocus={() => setFocusWithin(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocusWithin(false)}
        className={cn(
          'nav-shell fixed inset-x-0 top-0 z-50',
          ready ? 'opacity-100' : 'opacity-0',
          scrolled && !open ? 'nav-scrolled' : '',
        )}
      >
        <nav aria-label="Primary" className="container-x flex h-[var(--nav-h)] items-center justify-between gap-4">
          <a
            href="/"
            onClick={anchorClick('home', close)}
            className="nav-pill-group group flex min-h-11 items-center gap-3 rounded-full py-1 pl-1 pr-1 xs:pr-4"
            aria-label={`${profile.name} — home`}
          >
            <Logo className="transition-transform duration-500 group-hover:rotate-[-8deg]" />
            <span className="hidden flex-col leading-tight xs:flex">
              <span className="text-[0.95rem] font-semibold tracking-tight">
                <RollText text={profile.name} />
              </span>
              <span className="meta hidden !text-[0.68rem] sm:block">
                Karachi · {time}
              </span>
            </span>
          </a>

          {/* Desktop navigation with sliding active pill */}
          <ul ref={listRef} className="nav-pill-group relative hidden items-center rounded-full p-1 lg:flex">
            <span
              aria-hidden="true"
              className="nav-pill absolute left-0 top-1/2 h-9 rounded-full bg-fg/[0.07]"
              style={{ width: pill.w, transform: `translate(${pill.x}px, -50%)`, opacity: pill.on ? 1 : 0 }}
            />
            {navItems.map((item) => {
              const active = current === item.id
              return (
                <li key={item.id} className="relative">
                  <a
                    href={sectionHref(item.id)}
                    onClick={anchorClick(item.id)}
                    aria-current={active ? 'location' : undefined}
                    className={cn(
                      'relative inline-flex min-h-11 items-center px-4 text-[0.9rem] transition-colors duration-300',
                      active ? 'text-fg' : 'text-muted hover:text-fg',
                    )}
                  >
                    <RollText text={item.label} />
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="nav-pill-group flex items-center gap-1.5 rounded-full p-1">
            <PaletteSwitch className="!border-0 !p-0" />
            <ThemeToggle className="!size-10 !border-0" />
            <a
              href={sectionHref('contact')}
              onClick={anchorClick('contact')}
              className="btn btn-primary hidden !min-h-10 !rounded-full !px-5 lg:inline-flex"
            >
              <RollText text="Let’s Talk" />
              <ArrowRight size={16} className="i-arrow-right" aria-hidden="true" />
            </a>

            {/* Hamburger */}
            <button
              ref={toggleRef}
              type="button"
              className="relative grid size-10 place-items-center rounded-full bg-fg/[0.06] lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="relative block h-3 w-5" aria-hidden="true">
                <span
                  className={cn(
                    'absolute left-0 h-[1.5px] w-full bg-fg transition-all duration-500 ease-out-expo',
                    open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0',
                  )}
                />
                <span
                  className={cn(
                    'absolute left-0 h-[1.5px] w-full bg-fg transition-all duration-500 ease-out-expo',
                    open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0',
                  )}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            ref={menuRef}
            key="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            data-lenis-prevent
            className="fixed inset-0 z-40 overflow-y-auto bg-bg lg:hidden"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.55, ease: EASE, delay: 0.1 } }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="container-x relative flex min-h-full flex-col pb-10 pt-[calc(var(--nav-h)+1.5rem)]">
              <p className="eyebrow mb-4">Navigation</p>
              <ul className="flex flex-col">
                {navItems.map((item, i) => (
                  <li key={item.id} className="overflow-hidden border-b border-line">
                    <m.a
                      href={sectionHref(item.id)}
                      initial={{ y: '105%' }}
                      animate={{ y: '0%', transition: { delay: 0.25 + i * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
                      exit={{ y: '-105%', transition: { duration: 0.35, ease: EASE, delay: i * 0.02 } }}
                      onClick={(e) => {
                        e.preventDefault()
                        setOpen(false)
                        // wait for the scroll lock to lift before scrolling
                        setTimeout(() => goToSection(item.id), 80)
                      }}
                      aria-current={current === item.id ? 'location' : undefined}
                      className="group flex min-h-[3.75rem] items-center justify-between gap-4 py-2"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="meta w-6">{String(i + 1).padStart(2, '0')}</span>
                        <span
                          className={cn(
                            'text-[clamp(1.9rem,8vw,2.75rem)] font-semibold leading-none tracking-[-0.03em] transition-colors',
                            current === item.id ? 'font-serif font-normal italic text-accent-ink' : 'text-fg',
                          )}
                        >
                          {item.label}
                        </span>
                      </span>
                      <ArrowRight size={20} className="text-dim transition-transform group-active:translate-x-1" aria-hidden="true" />
                    </m.a>
                  </li>
                ))}
              </ul>

              <m.div
                className="mt-10 flex flex-col gap-3"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.5 } }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
              >
                <a
                  href={sectionHref('contact')}
                  className="btn btn-primary w-full"
                  onClick={(e) => {
                    e.preventDefault()
                    setOpen(false)
                    setTimeout(() => goToSection('contact'), 80)
                  }}
                >
                  Let&rsquo;s Talk
                  <ArrowRight size={18} aria-hidden="true" />
                </a>
                <a href={profile.resume.href} download={profile.resume.fileName} className="btn btn-quiet w-full">
                  <Download size={17} aria-hidden="true" />
                  Download CV
                </a>
              </m.div>

              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-10">
                <a href={`mailto:${profile.email}`} className="flex min-h-12 items-center gap-3 text-muted">
                  <Mail size={16} aria-hidden="true" />
                  <span className="break-all text-[0.95rem]">{profile.email}</span>
                </a>
                <p className="meta">Karachi · {time}</p>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  )
}

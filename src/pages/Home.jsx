import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import Hero from '../sections/Hero.jsx'
import About from '../sections/About.jsx'
import Experience from '../sections/Experience.jsx'
import Services from '../sections/Services.jsx'
import Process from '../sections/Process.jsx'
import Skills from '../sections/Skills.jsx'
import Education from '../sections/Education.jsx'
import Contact from '../sections/Contact.jsx'
import { getLenis } from '../motion/lenis.js'
import { ScrollTrigger } from '../motion/gsap.js'
import { getNavAction, savedScroll } from '../router/router.js'
import { goTo, LAYOUT_EVENT, scrollToY } from '../utils/scroll.js'

// Projects (and its images) is split out of the first paint, then prefetched when idle.
const loadProjects = () => import('../sections/Projects.jsx')
const Projects = lazy(loadProjects)

function ProjectsFallback() {
  return (
    <section id="projects" aria-label="Selected work" className="section border-t border-line">
      <div className="container-x min-h-[40rem]" />
    </section>
  )
}

/** Mounts in the same Suspense boundary as Projects, so it fires exactly when Projects is in the DOM. */
function OnMount({ callback }) {
  useEffect(() => callback(), [callback])
  return null
}

export default function Home({ ready }) {
  const [layoutReady, setLayoutReady] = useState(false)

  useEffect(() => {
    document.title = 'Hamza Khan | MERN Stack Developer'
  }, [])

  // page height is final: recompute scroll triggers and let the scroll-spy re-attach
  const onLayout = useCallback(() => {
    setLayoutReady(true)
    getLenis()?.resize()
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
    window.dispatchEvent(new Event(LAYOUT_EVENT))
  }, [])

  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 600))
    const id = idle(() => loadProjects())
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  // arriving with a #hash (link, case-study nav) → that section; Back/reload → where you were
  useEffect(() => {
    if (!ready || !layoutReady) return
    const hash = window.location.hash.slice(1)
    if (hash) goTo(decodeURIComponent(hash), { updateHash: false, immediate: true })
    else if (getNavAction() !== 'push') {
      const y = savedScroll()
      if (y) scrollToY(y)
    }
  }, [ready, layoutReady])

  return (
    <>
      <Hero ready={ready} />
      <About />
      <Experience />
      <Services />
      <Process />
      <Suspense fallback={<ProjectsFallback />}>
        <Projects />
        <OnMount callback={onLayout} />
      </Suspense>
      <Skills />
      <Education />
      <Contact />
    </>
  )
}

import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import Loader from './components/Loader.jsx'
import Navbar from './components/Navbar.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import Footer from './components/Footer.jsx'
import Cursor from './components/Cursor.jsx'
import PageTransition from './components/PageTransition.jsx'
import SmoothScroll from './motion/SmoothScroll.jsx'
import { ScrollTrigger } from './motion/gsap.js'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import { getNavAction, matchWork, savedScroll, usePath } from './router/router.js'
import { loadCaseStudy } from './router/routes.js'
import { watchSystemTheme } from './theme/theme.js'
import { prefersReducedMotion, scrollToY } from './utils/scroll.js'

const CaseStudy = lazy(loadCaseStudy)

const LOADER_KEY = 'hk-loader-seen'
const shouldShowLoader = () => {
  if (typeof window === 'undefined' || prefersReducedMotion()) return false
  try {
    return sessionStorage.getItem(LOADER_KEY) !== '1'
  } catch {
    return true
  }
}

export default function App() {
  const path = usePath()
  const slug = matchWork(path)
  const isHome = path === '/'
  const [loaderMounted, setLoaderMounted] = useState(shouldShowLoader)
  const [ready, setReady] = useState(() => !loaderMounted)

  const reveal = useCallback(() => {
    try {
      sessionStorage.setItem(LOADER_KEY, '1')
    } catch {
      /* private mode: loader will simply show again next visit */
    }
    setReady(true)
  }, [])
  const unmountLoader = useCallback(() => setLoaderMounted(false), [])

  useEffect(() => watchSystemTheme(), [])

  // every route change: top of the new page (pushed), or the remembered spot (Back / Forward)
  useLayoutEffect(() => {
    const action = getNavAction()
    if (action === 'load' || (isHome && window.location.hash)) return
    scrollToY(action === 'pop' ? (savedScroll() ?? 0) : 0)
    ScrollTrigger.refresh()
  }, [path, isHome])

  let page
  if (isHome) page = <Home ready={ready} />
  else if (slug)
    page = (
      <Suspense fallback={<div className="min-h-[100svh]" />}>
        <CaseStudy slug={slug} ready={ready} />
      </Suspense>
    )
  else page = <NotFound />

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict={false}>
        <SmoothScroll />
        <Cursor />
        <div className="grain">
          <a href="#main" className="skip-link">Skip to content</a>
          {loaderMounted && <Loader onReveal={reveal} onComplete={unmountLoader} />}
          <ScrollProgress />
          <Navbar ready={ready} path={path} />
          <main id="main" key={path}>
            {page}
          </main>
          <Footer />
        </div>
        <PageTransition />
      </LazyMotion>
    </MotionConfig>
  )
}

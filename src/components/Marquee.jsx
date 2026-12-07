import { useRef } from 'react'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../motion/gsap.js'
import { cn } from '../utils/cn.js'

/**
 * Seamless infinite marquee. Content is rendered twice and the track loops over -50%.
 * Scrolling speeds it up and its direction follows the scroll direction; it pauses while
 * off-screen. Decorative (aria-hidden) — every item also appears as real content elsewhere.
 * Reduced motion: a static row.
 */
export default function Marquee({ children, speed = 60, reverse = false, className, itemClassName }) {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const half = track.current.scrollWidth / 2
        const loop = gsap.fromTo(
          track.current,
          { xPercent: reverse ? -50 : 0 },
          { xPercent: reverse ? 0 : -50, ease: 'none', duration: half / speed, repeat: -1 },
        )
        // start deep into the repeat so a negative timeScale (scrolling up) never hits time 0
        loop.totalTime(loop.duration() * 200)
        let settle
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
          onUpdate: (self) => {
            const v = self.getVelocity()
            const boost = 1 + Math.min(Math.abs(v) / 400, 4)
            const sign = v < 0 ? -1 : 1
            gsap.to(loop, { timeScale: sign * boost, duration: 0.25, overwrite: true })
            settle?.kill()
            settle = gsap.to(loop, { timeScale: sign, duration: 1.2, delay: 0.25 })
          },
        })
        if (!st.isActive) loop.pause()
      })
    },
    { scope: root, dependencies: [speed, reverse] },
  )

  const group = (
    <div className={cn('flex shrink-0 items-center', itemClassName)}>{children}</div>
  )
  return (
    <div ref={root} aria-hidden="true" className={cn('overflow-hidden', className)}>
      <div ref={track} className="flex w-max will-change-transform">
        {group}
        {group}
      </div>
    </div>
  )
}

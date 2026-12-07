import { useEffect, useRef } from 'react'
import { registerOverlay } from '../router/transition.js'

/** The curtain used by transitionTo(). Hidden and inert until a transition runs. */
export default function PageTransition() {
  const ref = useRef(null)
  useEffect(() => registerOverlay(ref.current), [])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="invisible fixed inset-0 z-[95] grid place-items-center bg-accent text-on-accent"
      style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
    >
      <div className="overflow-hidden px-6 text-center">
        <p data-label className="font-serif text-[clamp(2.5rem,1rem+6vw,6.5rem)] italic leading-[1.05] tracking-[-0.02em]" />
      </div>
    </div>
  )
}

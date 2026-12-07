import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { prefersReducedMotion } from '../utils/scroll.js'

const STEP = 72 // degrees between neighbouring cards (5 slots, whatever the item count)
const VISIBLE = 110 // cards further round the ring than this are hidden

/**
 * A ring of curved cards orbiting a backdrop headline (after miscstudio.nl).
 *
 * Each card is bent around a vertical cylinder by slicing its face into `strips` vertical
 * strips, each showing its own slice of the face, rotated onto the arc. Faces are plain React
 * nodes (an image, a card layout…) and are rendered aria-hidden: the parent section provides
 * the accessible text and controls.
 *
 * Controlled from outside through `ref` → { go(dir), show(i) }; reports the front card via
 * `onIndexChange`. Drag / swipe spins it; a click on a side card brings it to the front, a click
 * on the front card calls `onFrontClick`.
 */
export default function CurvedRing({
  ref,
  items,
  renderFace,
  onIndexChange,
  onFrontClick,
  backdrop,
  bubble = 'View',
  aspect = 0.62, // height / width of a card
  strips = 16,
  bend = 0.62, // radians of arc each card bends through
  size = { small: 0.74, large: 0.42, max: 760, height: 0.65 },
  className = '',
}) {
  const total = items.length
  const stage = useRef(null)
  const bubbleEl = useRef(null)
  const bubbleTo = useRef(null)
  const cards = useRef([])
  const pos = useRef(0) // continuous ring position, in items
  const target = useRef(0)
  const tween = useRef(null)
  const drag = useRef(null)
  const [geo, setGeo] = useState(null)
  const [index, setIndex] = useState(0)
  const geoRef = useRef(null)
  geoRef.current = geo

  const delta = useCallback(
    (a, b) => {
      let d = (a - b) % total
      if (d > total / 2) d -= total
      if (d < -total / 2) d += total
      return d
    },
    [total],
  )
  const indexOf = useCallback((p) => ((Math.round(p) % total) + total) % total, [total])

  // place each card on the ring for the current position
  const render = useCallback(() => {
    const g = geoRef.current
    if (!g) return
    cards.current.forEach((el, i) => {
      if (!el) return
      const t = delta(i, pos.current) * STEP
      const y = Math.sin((t * Math.PI) / 180) * g.W * 0.19 // left side rises, right side sinks
      el.style.transform = `translate3d(0,${y.toFixed(2)}px,${-g.Rr}px) rotateY(${t.toFixed(3)}deg) translateZ(${g.Rr}px)`
      // no opacity here: it would flatten the 3D card
      el.style.visibility = Math.abs(t) > VISIBLE ? 'hidden' : 'visible'
    })
    const i = indexOf(pos.current)
    setIndex((prev) => (prev === i ? prev : i))
  }, [delta, indexOf])

  useEffect(() => onIndexChange?.(index), [index, onIndexChange])

  const spinTo = useCallback(
    (to, { duration = 1.1, ease = 'power3.inOut' } = {}) => {
      target.current = to
      tween.current?.kill()
      if (prefersReducedMotion()) {
        pos.current = to
        render()
        return
      }
      const proxy = { v: pos.current }
      tween.current = gsap.to(proxy, {
        v: to,
        duration,
        ease,
        onUpdate: () => {
          pos.current = proxy.v
          render()
        },
      })
    },
    [render],
  )

  const go = useCallback((dir) => spinTo(Math.round(target.current) + dir), [spinTo])
  const show = useCallback((i) => spinTo(target.current + delta(i, target.current)), [spinTo, delta])
  useImperativeHandle(ref, () => ({ go, show }), [go, show])

  // geometry follows the stage size
  useEffect(() => {
    const el = stage.current
    const ro = new ResizeObserver(() => {
      const sw = el.clientWidth
      const sh = el.clientHeight
      const small = sw < 640
      const W = Math.round(Math.min(sw * (small ? size.small : size.large), (sh * size.height) / aspect, size.max))
      const g = { W, H: Math.round(W * aspect), Rc: W / bend, Rr: W * (small ? 0.78 : 0.84), persp: small ? 1300 : 2000 }
      setGeo((prev) => (prev && prev.W === g.W && prev.H === g.H ? prev : g))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [aspect, bend, size.small, size.large, size.max, size.height])
  useLayoutEffect(render, [geo, render])

  // entrance: the ring spins in once it reaches the viewport; the headline drifts with the scroll
  useGSAP(
    () => {
      if (!geo) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(stage.current.querySelector('[data-scene]'), {
          opacity: 0,
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: stage.current,
            start: 'top 80%',
            once: true,
            onEnter: () => {
              pos.current = target.current - 1.4
              render()
              spinTo(target.current, { duration: 2, ease: 'expo.out' })
            },
          },
        })
        gsap.fromTo(
          stage.current.querySelector('[data-backdrop]'),
          { yPercent: 14 },
          { yPercent: -14, ease: 'none', scrollTrigger: { trigger: stage.current, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    },
    { scope: stage, dependencies: [!!geo] },
  )

  // bubble that trails the pointer over the front card (mouse only)
  useEffect(() => {
    const b = bubbleEl.current
    if (!b) return
    gsap.set(b, { xPercent: -50, yPercent: -50, scale: 0 })
    bubbleTo.current = {
      x: gsap.quickTo(b, 'x', { duration: 0.45, ease: 'power3' }),
      y: gsap.quickTo(b, 'y', { duration: 0.45, ease: 'power3' }),
      on: false,
    }
  }, [])
  const setBubble = (on) => {
    const q = bubbleTo.current
    if (!q || q.on === on) return
    q.on = on
    gsap.to(bubbleEl.current, { scale: on ? 1 : 0, duration: on ? 0.5 : 0.3, ease: on ? 'back.out(2)' : 'power2.in', overwrite: 'auto' })
  }

  const cardAt = (e) => {
    const el = e.target.closest?.('[data-card]')
    return el ? Number(el.dataset.card) : -1
  }
  const onPointerDown = (e) => {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, start: pos.current, card: cardAt(e), moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (d && geo) {
      const dx = e.clientX - d.x
      if (!d.moved && Math.abs(dx) > 6) {
        d.moved = true
        tween.current?.kill()
        stage.current.setPointerCapture?.(e.pointerId)
        setBubble(false)
      }
      if (d.moved) {
        const now = performance.now()
        const unit = geo.W * 0.95
        d.v = (-(e.clientX - d.lastX) / unit / Math.max(1, now - d.lastT)) * 1000
        d.lastX = e.clientX
        d.lastT = now
        pos.current = d.start - dx / unit
        target.current = pos.current
        render()
        return
      }
    }
    if (e.pointerType !== 'mouse' || !bubbleTo.current) return
    const r = stage.current.getBoundingClientRect()
    const over = cardAt(e)
    bubbleTo.current.x(e.clientX - r.left)
    bubbleTo.current.y(e.clientY - r.top)
    setBubble(over !== -1 && over === indexOf(pos.current))
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved) {
      spinTo(Math.round(pos.current + gsap.utils.clamp(-2, 2, d.v * 0.25)), { duration: 0.9, ease: 'power3.out' })
    } else if (d.card !== -1) {
      if (d.card === indexOf(pos.current)) onFrontClick?.(d.card)
      else show(d.card)
    }
  }

  return (
    <div
      ref={stage}
      className={`relative mx-auto w-full max-w-[110rem] cursor-grab touch-pan-y select-none active:cursor-grabbing ${className}`}
      style={geo ? { perspective: `${geo.persp}px` } : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => setBubble(false)}
      onDragStart={(e) => e.preventDefault()}
    >
      {geo && (
        <div data-scene className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]">
          {/* backdrop sits at the ring's axis: front cards pass in front of it, back ones behind */}
          <div
            className="pointer-events-none absolute inset-0 grid place-items-center px-4 [transform-style:preserve-3d]"
            style={{ transform: `translateZ(${-geo.Rr}px) scale(${(geo.persp + geo.Rr) / geo.persp})` }}
            aria-hidden="true"
          >
            <div data-backdrop>{backdrop}</div>
          </div>

          {items.map((item, i) => (
            <div key={i} ref={(el) => (cards.current[i] = el)} data-card={i} className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]" aria-hidden="true">
              <div className={`${i % 2 ? 'float-y-slow' : 'float-y'} [transform-style:preserve-3d]`}>
                {/* only cards near the front carry their (possibly heavy) faces */}
                {Math.abs(delta(i, index)) <= 2 && <Curved geo={geo} strips={strips} bend={bend} face={renderFace(item, i, i === index, geo)} />}
              </div>
            </div>
          ))}
        </div>
      )}

      {bubble && (
        <span
          ref={bubbleEl}
          className="pointer-events-none absolute left-0 top-0 z-20 grid size-[5.5rem] place-items-center rounded-full bg-accent text-[1rem] font-medium text-on-accent"
          aria-hidden="true"
        >
          {bubble}
        </span>
      )}
    </div>
  )
}

/** One card bent around a cylinder: `strips` slices of the same face, each rotated onto the arc. */
function Curved({ geo, strips, bend, face }) {
  const { W, H, Rc } = geo
  const slice = W / strips
  const radius = Math.max(8, W * 0.035)
  const half = bend / 2
  return Array.from({ length: strips }, (_, k) => {
    const beta = ((k + 0.5) / strips) * bend - half
    const x = Rc * Math.sin(beta)
    const z = Rc * (Math.cos(beta) - 1)
    // edges darken slightly to sell the curve; a gradient per strip keeps it free of banding
    const shadeAt = (b) => (0.2 * (b / half) ** 2).toFixed(3)
    const step = bend / strips
    const l = shadeAt(beta - step / 2)
    const r = shadeAt(beta + step / 2)
    return (
      <span
        key={k}
        className="pointer-events-auto absolute left-0 top-0 block overflow-hidden [backface-visibility:hidden]"
        style={{
          width: slice + 1,
          height: H,
          marginLeft: -(slice + 1) / 2,
          marginTop: -H / 2,
          transform: `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${beta.toFixed(4)}rad)`,
          borderRadius: k === 0 ? `${radius}px 0 0 ${radius}px` : k === strips - 1 ? `0 ${radius}px ${radius}px 0` : undefined,
          outline: '1px solid transparent',
        }}
      >
        <span className="absolute top-0 block" style={{ left: -(k * slice) + 0.5, width: W, height: H }}>
          {face}
        </span>
        <span className="absolute inset-0 block" style={{ background: `linear-gradient(to right, rgb(0 0 0 / ${l}), rgb(0 0 0 / ${r}))` }} />
      </span>
    )
  })
}

import { Fragment, useRef } from 'react'
import { gsap, MQ, useGSAP } from '../motion/gsap.js'
import { cn } from '../utils/cn.js'

/**
 * Text split into masked words or characters, rendered by React (so React and GSAP never fight
 * over the DOM). The split copy is aria-hidden; a visually-hidden copy carries the real text.
 *
 * `text` is a string or a list of [string, className] parts, e.g.
 *   [['Let’s '], ['build', 'font-serif italic'], [' it.']]
 * Animate the `.split-item` elements (they sit inside overflow-clipped `.split-mask`s).
 */
const toParts = (text) => (typeof text === 'string' ? [[text]] : text)
export const plainText = (text) => toParts(text).map(([t]) => t).join('')

export function SplitText({ text, by = 'words', className }) {
  const words = []
  toParts(text).forEach(([t, cls]) => {
    t.split(/(\s+)/).forEach((w) => {
      if (!w) return
      if (/^\s+$/.test(w)) words.push({ space: true })
      else words.push({ w, cls })
    })
  })
  return (
    <span aria-hidden="true" className={cn('split', className)}>
      {words.map((item, i) =>
        item.space ? (
          <Fragment key={i}> </Fragment>
        ) : (
          <span key={i} className={cn('split-word', item.cls)}>
            {by === 'chars' ? (
              [...item.w].map((c, j) => (
                <span key={j} className="split-mask">
                  <span className="split-item">{c}</span>
                </span>
              ))
            ) : (
              <span className="split-mask">
                <span className="split-item">{item.w}</span>
              </span>
            )}
          </span>
        ),
      )}
    </span>
  )
}

/**
 * Heading / text that rises out of its masks the first time it scrolls into view.
 * Renders <Tag> with the accessible text + the animated split.
 */
export function RevealText({ as: Tag = 'span', text, by = 'words', className, stagger, delay = 0, start = 'top 85%', ...rest }) {
  const ref = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(ref.current.querySelectorAll('.split-item'), {
          yPercent: 115,
          duration: 1.15,
          ease: 'expo.out',
          delay,
          stagger: stagger ?? (by === 'chars' ? 0.022 : 0.055),
          scrollTrigger: { trigger: ref.current, start, once: true },
        })
      })
    },
    { scope: ref },
  )
  return (
    <Tag ref={ref} className={className} {...rest}>
      <span className="sr-only">{plainText(text)}</span>
      <SplitText text={text} by={by} />
    </Tag>
  )
}

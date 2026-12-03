import { cn } from '../utils/cn.js'

/**
 * Letter-roll hover label: each character slides up to reveal an identical copy beneath
 * (drawn with text-shadow, so there is only one text node per letter). Triggered by hover or
 * keyboard focus on the nearest link / button (see .roll in index.css). Pure CSS.
 */
export default function RollText({ text, className }) {
  return (
    <span className={cn('roll', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="roll-inner">
        {[...text].map((c, i) => (
          <span key={i} className="roll-c" style={{ '--i': i }}>
            {c === ' ' ? ' ' : c}
          </span>
        ))}
      </span>
    </span>
  )
}

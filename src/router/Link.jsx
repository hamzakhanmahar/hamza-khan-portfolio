import { transitionTo } from './transition.js'
import { preload } from './routes.js'

/** In-app link: real href (open-in-new-tab, no-JS), curtain transition on a plain click. */
export default function Link({ to, title, onClick, ...rest }) {
  return (
    <a
      href={to}
      onPointerEnter={() => preload(to)}
      onFocus={() => preload(to)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        transitionTo(to, { title })
      }}
      {...rest}
    />
  )
}

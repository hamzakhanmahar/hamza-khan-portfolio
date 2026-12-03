import { flushSync } from 'react-dom'
import { prefersReducedMotion } from '../utils/scroll.js'

/**
 * Theme store. The initial value is applied before first paint by the inline script in
 * index.html (same key + same rules), so React only ever reads what is already on <html>.
 * Keep STORAGE_KEY and META_COLOR in sync with that script.
 */
export const STORAGE_KEY = 'hk-theme'
const META_COLOR = { dark: '#0b0d0c', light: '#f6f7f2' }
const listeners = new Set()

const root = () => document.documentElement
export const getTheme = () => (root().dataset.theme === 'light' ? 'light' : 'dark')

function readStored() {
  try {
    const t = localStorage.getItem(STORAGE_KEY)
    return t === 'light' || t === 'dark' ? t : null
  } catch {
    return null
  }
}

function apply(theme) {
  const el = root()
  el.dataset.theme = theme
  el.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme])
  listeners.forEach((l) => l())
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Switch theme and remember the choice.
 * origin {x, y} (viewport px) = where the circular reveal starts, usually the toggle button.
 */
export function setTheme(theme, { origin } = {}) {
  if (theme === getTheme()) return
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* private mode: the choice simply isn't remembered */
  }

  if (prefersReducedMotion()) {
    apply(theme)
    return
  }

  if (document.startViewTransition && origin) {
    const { x, y } = origin
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    // flushSync so React state that depends on the theme is painted inside the "new" snapshot
    const vt = document.startViewTransition(() => flushSync(() => apply(theme)))
    vt.ready
      .then(() =>
        root().animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {})
    return
  }

  const el = root()
  el.classList.add('theme-fade')
  apply(theme)
  setTimeout(() => el.classList.remove('theme-fade'), 500)
}

/** Follow OS changes until the visitor makes an explicit choice. Returns a cleanup function. */
export function watchSystemTheme() {
  const mq = window.matchMedia('(prefers-color-scheme: light)')
  const onChange = () => {
    if (!readStored()) apply(mq.matches ? 'light' : 'dark')
  }
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

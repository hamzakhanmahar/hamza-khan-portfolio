import { flushSync } from 'react-dom'
import { prefersReducedMotion } from '../utils/scroll.js'

/**
 * Theme store: two independent choices, both remembered in localStorage.
 *   palette (visual theme): 'studio' (Studio Blue) | 'warm' (Warm Editorial)
 *   mode (appearance):      'dark' | 'light'  — first visit follows the OS setting
 * Both live as attributes on <html> (data-palette, data-theme) and are applied before first
 * paint by the inline script in index.html (same keys, same rules — keep them in sync).
 */
export const PALETTES = [
  { id: 'studio', label: 'Studio Blue' },
  { id: 'warm', label: 'Warm Editorial' },
]
const KEYS = { mode: 'hk-theme', palette: 'hk-palette' }
const META_COLOR = {
  studio: { dark: '#0c0c0e', light: '#f5f5f3' },
  warm: { dark: '#222438', light: '#f7f3ec' },
}
const listeners = new Set()
const root = () => document.documentElement

export const getTheme = () => (root().dataset.theme === 'light' ? 'light' : 'dark')
export const getPalette = () => (root().dataset.palette === 'warm' ? 'warm' : 'studio')
export const getSnapshot = () => `${getPalette()}:${getTheme()}`

function readStored(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode: the choice simply isn't remembered */
  }
}

function apply({ mode = getTheme(), palette = getPalette() }) {
  const el = root()
  el.dataset.theme = mode
  el.dataset.palette = palette
  el.style.colorScheme = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[palette][mode])
  listeners.forEach((l) => l())
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Apply with a circular reveal from `origin` (View Transitions), a colour fade, or instantly. */
function transition(next, origin) {
  if (prefersReducedMotion()) return apply(next)
  if (document.startViewTransition && origin) {
    const { x, y } = origin
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    // flushSync so React state that depends on the theme is painted inside the "new" snapshot
    const vt = document.startViewTransition(() => flushSync(() => apply(next)))
    vt.ready
      .then(() =>
        root().animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {})
    return
  }
  const el = root()
  el.classList.add('theme-fade')
  apply(next)
  setTimeout(() => el.classList.remove('theme-fade'), 500)
}

export function setTheme(mode, { origin } = {}) {
  if (mode === getTheme()) return
  store(KEYS.mode, mode)
  transition({ mode }, origin)
}

export function setPalette(palette, { origin } = {}) {
  if (palette === getPalette()) return
  store(KEYS.palette, palette)
  transition({ palette }, origin)
}

/** Follow OS appearance changes until the visitor makes an explicit choice. Returns a cleanup. */
export function watchSystemTheme() {
  const mq = window.matchMedia('(prefers-color-scheme: light)')
  const onChange = () => {
    const saved = readStored(KEYS.mode)
    if (saved !== 'light' && saved !== 'dark') apply({ mode: mq.matches ? 'light' : 'dark' })
  }
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

/** Read a CSS custom property as resolved on `el` (used by canvas graphics). */
export const cssVar = (el, name) => getComputedStyle(el).getPropertyValue(name).trim()

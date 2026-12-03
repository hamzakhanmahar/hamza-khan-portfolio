import { useSyncExternalStore } from 'react'

/**
 * Tiny History-API router (two routes don't justify a routing library).
 * - usePath() re-renders on push/pop.
 * - Scroll position is remembered per history entry (sessionStorage), so Back/Forward and
 *   reload land where the visitor was. getNavAction() tells pages how they were reached.
 */
const listeners = new Set()
const STORE = 'hk-scroll'
let action = 'load' // 'load' | 'push' | 'pop'

const newKey = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const entryKey = () => history.state?.key ?? 'root'
/** Also fired as a DOM event so non-React pieces (e.g. the cursor) can reset on page change. */
export const NAVIGATE_EVENT = 'hk:navigate'
const notify = () => {
  listeners.forEach((l) => l())
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}

function readStore() {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) || '{}')
  } catch {
    return {}
  }
}

export function rememberScroll() {
  try {
    const m = readStore()
    m[entryKey()] = Math.round(window.scrollY)
    sessionStorage.setItem(STORE, JSON.stringify(m))
  } catch {
    /* storage unavailable: restoration simply falls back to the top */
  }
}

export const savedScroll = () => readStore()[entryKey()]
export const getNavAction = () => action

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  if (!history.state?.key) history.replaceState({ ...history.state, key: newKey() }, '')
  let t = 0
  window.addEventListener(
    'scroll',
    () => {
      clearTimeout(t)
      t = setTimeout(rememberScroll, 120)
    },
    { passive: true },
  )
  window.addEventListener('pagehide', rememberScroll)
  window.addEventListener('popstate', () => {
    action = 'pop'
    notify()
  })
}

export function navigate(to, { replace = false } = {}) {
  rememberScroll()
  history[replace ? 'replaceState' : 'pushState']({ key: newKey() }, '', to)
  action = 'push'
  notify()
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname, () => '/')

/** '/work/:slug' → slug, otherwise null. */
export const matchWork = (path) => /^\/work\/([a-z0-9-]+)\/?$/.exec(path)?.[1] ?? null

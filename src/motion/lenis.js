/**
 * Holds the active Lenis instance (or null when smooth scrolling is off, e.g. reduced motion).
 * A plain module singleton instead of React context: scroll helpers read it imperatively,
 * so nothing re-renders when it is created or destroyed.
 */
let instance = null
export const getLenis = () => instance
export const setLenis = (lenis) => {
  instance = lenis
}

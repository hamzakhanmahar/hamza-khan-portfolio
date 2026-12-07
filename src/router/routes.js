/** Route chunks, shared by App (lazy) and links (prefetch on hover / focus). */
export const loadCaseStudy = () => import('../pages/CaseStudy.jsx')

export function preload(to) {
  if (to.startsWith('/work/')) loadCaseStudy()
}

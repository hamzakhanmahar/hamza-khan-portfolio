import { useEffect } from 'react'
import Link from '../router/Link.jsx'
import { RevealText } from '../components/SplitText.jsx'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | Hamza Khan'
  }, [])
  return (
    <section className="section flex min-h-[100svh] items-center pt-[var(--nav-h)]">
      <div className="container-x">
        <p className="eyebrow !text-accent-ink">404</p>
        <RevealText as="h1" text={[['This page '], ['doesn’t exist.', 'font-serif italic font-normal text-accent-ink']]} className="display mt-6 !text-[clamp(3rem,1rem+8vw,8rem)]" />
        <Link to="/" className="btn btn-primary mt-10">Back to the homepage</Link>
      </div>
    </section>
  )
}

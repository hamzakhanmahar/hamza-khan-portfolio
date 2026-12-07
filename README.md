# Hamza Khan — Portfolio

React 19 + Vite + Tailwind CSS v4, animated with GSAP (ScrollTrigger) + Lenis smooth scrolling, with Framer Motion for mount/unmount transitions. Content is sourced from the CV; nothing is invented.

```bash
cp .env.example .env   # then set VITE_SITE_URL
npm install
npm run dev        # local dev server
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

## What to edit

| What | Where |
| --- | --- |
| Name, email, statement, **social links** | `src/data/profile.js` |
| Experience | `src/data/experience.js` |
| Projects (+ future Live / GitHub links) | `src/data/projects.js` |
| Technologies | `src/data/skills.js` |
| Education & certification | `src/data/education.js` |
| Production URL (canonical, OG tags, sitemap, robots) | `.env` → `VITE_SITE_URL` |
| Colours, dark + light theme | `src/index.css` → `[data-theme="dark"]` / `[data-theme="light"]` token blocks |

## Things still waiting on you

1. **Fiverr URL** — `src/data/profile.js` → `socials` → `fiverr.url`. Until it is filled in, the Fiverr link is hidden from visitors (dev mode shows a reminder).
2. **Production URL** — set `VITE_SITE_URL` in `.env` (copied from `.env.example`; `.env` is not committed) before deploying, so share previews and the sitemap point at the real domain.
3. **Project links** — when you have real URLs, add `links: { live: '…', github: '…' }` to a project in `src/data/projects.js`. The buttons (and a "VIEW" cursor on the visual) appear automatically. Until then no link buttons are rendered.

## Assets

- `public/resume/Hamza-Khan-Resume.pdf` — your original CV, copied byte-for-byte (not regenerated).
- `public/images/hamza-khan-profile.webp` (+ `-480.webp`) — your photo, cropped to 4:5 and compressed. No retouching or colour changes.
- `public/images/og-image.jpg` — 1200×630 social share image built from the same photo.
- To replace the CV later, overwrite the PDF using the same file name.

## Themes

- Two visual themes — **Studio Blue** (near-black / near-white, electric blue) and **Warm Editorial** (navy `#222438`, cream `#F7F3EC`, orange `#F07D52`) — each with a dark and a light appearance. Visitors pick both from the navbar; both choices are saved in `localStorage` and the first visit follows the OS appearance.
- All colours live in `src/index.css` as token blocks per `[data-palette][data-theme]`. Components use token classes only: `bg-accent` / `text-on-accent` for fills, `text-accent-ink` for accent-coloured text (kept ≥ 4.5:1 in every combination).
- `.mode-dark` / `.mode-light` force an appearance on one element while keeping the palette (the Process section is always dark).
- The choice is applied before first paint by the inline script in `index.html`; logic lives in `src/theme/`.

## Motion

- `src/motion/gsap.js` is the only place GSAP is configured — import `gsap`, `ScrollTrigger`, `useGSAP` and the `MQ` media conditions from there. Every animation runs inside `gsap.matchMedia()` (`MQ.motion`, `MQ.desk`, `MQ.touch`) and sets its own start state, so reduced-motion visitors see the finished layout.
- `src/motion/SmoothScroll.jsx` runs Lenis on GSAP's ticker (off for reduced motion; touch scrolling stays native).
- Interaction components: `RollText` (letter-roll hover/focus), `SplitText` / `RevealText` (masked word/char reveals rendered by React), `Marquee` (scroll-velocity aware). No pointer-following effects: everything works with keyboard and touch.
- Particle graphics are plain 2D canvas (`src/motion/useCanvasLoop.js`): `ParticleWave` (hero terrain), `ParticleRing` (portrait ring) and `ProcessField` (formations that re-shape per process stage). They pause off-screen and in background tabs, and draw a single still frame for reduced motion.
- Process stages are in `src/data/process.js`; the project showcase (arrows / ← → keys / swipe) is `src/sections/Projects.jsx`.
- In-page navigation goes through `goToSection()` / `anchorClick()` in `src/utils/scroll.js`: smooth scroll on the home page, page transition from anywhere else.

## Pages & routing

- `/` (home) and `/work/:slug` (case study per project, `slug` = the project `id` in `projects.js`); anything else shows a 404 page.
- A tiny History-API router lives in `src/router/` (scroll position is restored on Back/Forward/reload). `Link` from `src/router/Link.jsx` plays the accent curtain transition.
- `public/_redirects` makes Netlify serve the app for `/work/*`. On other hosts, configure an SPA fallback to `index.html`. The sitemap lists every case study automatically.

## Notes

- Contact form is `mailto:`-based (no backend, nothing stored).
- The page loader (counter + curtain) shows once per browser session and never for reduced-motion users.

import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { projects } from './src/data/projects.js'

/**
 * Emits robots.txt + sitemap.xml (home + every /work/:slug case study) at build time using VITE_SITE_URL,
 * so the only thing to change after deploying is the .env value.
 */
function seoFiles(siteUrl) {
  const base = siteUrl.replace(/\/$/, '')
  return {
    name: 'seo-files',
    generateBundle() {
      const url = (path, priority) =>
        `  <url>\n    <loc>${base}${path}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`
      const urls = url('/', '1.0') + projects.map((p) => url(`/work/${p.id}`, '0.7')).join('')
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = env.VITE_SITE_URL || 'https://your-domain.example'
  return {
    plugins: [react(), tailwindcss(), seoFiles(siteUrl)],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      sourcemap: false,
      rolldownOptions: {
        output: {
          // long-lived vendor chunks: cached across deploys, downloaded in parallel with app code
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: 'motion', test: /node_modules[\\/](gsap|@gsap|lenis|framer-motion|motion-dom|motion-utils)[\\/]/ },
            ],
          },
        },
      },
    },
  }
})

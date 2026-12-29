import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { paths } from './src/icons.js'
import { profile } from './src/content.js'
import { defineConfig } from 'vite'
import { seoPages, siteOrigin } from './scripts/seo.js'
import { dirname, join } from 'node:path'

const origin = siteOrigin(process.env)
const seo = seoPages(origin, process.env.VERCEL_ENV === 'preview' || origin.startsWith('http:'))

const services = new URL('./src/services.html', import.meta.url)

export default defineConfig({
  appType: 'mpa',
  // Keep the entry and HTML at the same level so lazy imports resolve identically.
  build: { rollupOptions: { output: { entryFileNames: '[name]-[hash].js' } } },
  plugins: [
    {
      name: 'static-portfolio',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url.split('?')[0]
          if (!seo.entries.has(path)) return next()
          const type = path.endsWith('.xml')
            ? 'application/xml'
            : path.endsWith('.txt')
              ? 'text/plain'
              : 'text/html'
          res.setHeader('Content-Type', type + '; charset=utf-8')
          res.end(seo.entries.get(path))
        })
      },
      writeBundle(options) {
        for (const [path, content] of seo.entries) {
          const file = join(options.dir, path.slice(1))
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(file, content)
        }
      },
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          // Render the header and social links at their final size before the first paint.
          const links = `<a href="${profile.github}"><b data-icon="github"></b>GitHub</a><a href="${profile.linkedin}"><b data-icon="linkedin"></b>LinkedIn</a>`
          return seo
            .home(html)
            .replace('<div id="offer"></div>', () => readFileSync(services, 'utf8'))
            .replaceAll('<div class="links"></div>', `<div class="links">${links}</div>`)
            .replace(
              /data-icon="(\w+)"([^>]*)>/g,
              (tag, key) =>
                tag + `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`,
            )
        },
      },
    },
    {
      name: 'inline-portfolio-entry',
      apply: 'build',
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          const page = bundle['index.html']
          // Send the small entry and styles in one response. Keep optional modules separate.
          page.source = page.source
            .replace(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g, (tag, file) => {
              const sheet = bundle[file]
              if (sheet?.type !== 'asset') return tag
              delete bundle[file]
              return '<style>' + sheet.source + '</style>'
            })
            .replace(/<script type="module"[^>]*src="\/([^"]+\.js)"><\/script>/g, (tag, file) => {
              const entry = bundle[file]
              if (!entry?.isEntry || entry.imports.length) return tag
              delete bundle[file]
              return (
                '<script type="module">' + entry.code.replace(/<\/script/gi, '<\\/script') + '</script>'
              )
            })
        },
      },
    },
  ],
})

import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

const services = new URL('./src/services.html', import.meta.url)

export default defineConfig({
  // Keep the entry and HTML at the same level so lazy imports resolve identically.
  build: { rollupOptions: { output: { entryFileNames: '[name]-[hash].js' } } },
  plugins: [
    {
      name: 'static-services',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return html.replace('<div id="offer"></div>', () => readFileSync(services, 'utf8'))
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
              return '<script type="module">' + entry.code.replace(/<\/script/gi, '<\\/script') + '</script>'
            })
        },
      },
    },
  ],
})

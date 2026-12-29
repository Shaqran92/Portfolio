import { strict as assert } from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import { projects } from '../src/content.js'
import { projectPath } from '../src/paths.js'
import { siteOrigin } from './seo.js'

const origin = siteOrigin(process.env)
const preview = process.env.VERCEL_ENV === 'preview' || origin.startsWith('http:')
const read = (path) => readFileSync('dist' + path, 'utf8')
const paths = ['/', ...projects.map((p) => projectPath(p.id))]
const sitemap = [...read('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
assert.equal(new Set(paths).size, paths.length)
assert.deepEqual(
  sitemap,
  paths.map((p) => origin + p),
)
assert.ok(read('/robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
const home = read('/index.html')
const titles = new Set(),
  descriptions = new Set()
for (const path of paths) {
  const html = path === '/' ? home : read(path)
  const content = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
  const url = origin + path
  assert.equal(content.match(/<h1\b/g)?.length, 1, path)
  assert.equal(content.match(/rel="canonical"/g)?.length, 1, path)
  assert.ok(content.includes('rel="canonical" href="' + url + '"'), path)
  assert.ok(content.includes('property="og:url" content="' + url + '"'), path)
  assert.ok(content.includes('property="og:image" content="' + origin + '/share.png"'), path)
  assert.ok(content.includes('name="twitter:card" content="summary_large_image"'), path)
  assert.equal(content.includes('name="robots" content="noindex'), preview, path)
  const title = content.match(/<title>([^<]+)<\/title>/)?.[1]
  const desc = content.match(/name="description" content="([^"]+)"/)?.[1]
  assert.ok(title && desc && !titles.has(title) && !descriptions.has(desc), path)
  titles.add(title)
  descriptions.add(desc)
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])[
    '@graph'
  ]
  assert.ok(
    graph.some(
      (node) => node.url === url && node['@type'] === (path === '/' ? 'ProfilePage' : 'WebPage'),
    ),
    path,
  )
  if (path !== '/') assert.ok(home.includes('href="' + path + '"'), path)
  for (const [, file] of content.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    assert.ok(
      file === '/' || existsSync('dist' + decodeURIComponent(file)),
      path + ' links to missing ' + file,
    )
  }
}
assert.ok(read('/404.html').includes('noindex'))
console.log(
  'Checked ' +
    paths.length +
    ' HTML pages, structured data, links, sharing metadata, robots and sitemap for ' +
    origin,
)

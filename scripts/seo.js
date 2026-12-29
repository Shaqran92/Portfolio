import { profile, projects } from '../src/content.js'
import { projectPath } from '../src/paths.js'
import { projectNotes } from '../src/notes.js'
import { readFileSync } from 'node:fs'

const summaries = {
  citypulse:
    'Compare LightGBM forecasts with observed NYC taxi pickups across 262 zones. Explore the historical test data, weekly baseline and downloadable MAE calculation.',
  helpdesknet:
    'See how Shaqran Hussain used TF-IDF and LinearSVC to flag possible label errors in 50,000 support tickets, with held-out results and evaluation limits.',
  skypulse:
    'Explore weather and air quality across 12 Pakistani cities in a Power BI dashboard built with Power Query and DAX by Shaqran Hussain.',
  edumind:
    'Explore the Python and PyQt6 study assistant that won OpenHack 2025. EduMind turns lecture notes into quizzes, flashcards and concept maps.',
  psl: 'Explore Pakistan Super League scoring by over, team and venue using 83,799 deliveries from 357 matches in a Python and Power BI dashboard.',
  pakmart:
    'See how a Power BI dashboard separates cancelled orders from completed sales across 570,000 orders in a Pakistan e-commerce dataset.',
  brazil:
    'Trace Brazilian e-commerce orders from payment to delivery and customer review with MySQL, AWS RDS and six Streamlit dashboard views.',
  superstore:
    'Compare sales and profit by product category in the Global Superstore dataset. Download a MySQL query and review the limitations of category totals.',
  goog: 'Explore daily Google stock prices from 2004 to 2025 with pandas and Matplotlib. Review rolling averages, time windows and the limits of historical trends.',
  hr: 'Explore an employee attrition dashboard built in Power BI using 1,470 sample records. See how the turnover rate was calculated and download a sample query.',
  emergencylink:
    'Follow a simulated hospital referral from registration to ambulance tracking in EmergencyLink, a hackathon prototype using FastAPI, React and MongoDB.',
  mri: 'Read Shaqran Hussain’s MUET research on brain MRI quality assessment, simulated defects, reader comparisons and the limits of external validation.',
}
const escape = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const topics = {
  citypulse: 'NYC Taxi Demand Forecasting',
  skypulse: 'Pakistan Weather Dashboard',
  edumind: 'Python Study Assistant',
  helpdesknet: 'Ticket Classification',
  mri: 'Brain MRI Quality Research',
  emergencylink: 'Referral Simulation',
  psl: 'Cricket Analytics in Power BI',
  pakmart: 'E-commerce Dashboard',
}
const home = {
  title: 'Shaqran Hussain | Data Analyst & Machine Learning Engineer',
  description:
    'Explore Shaqran Hussain’s Python, SQL and Power BI projects, applied machine learning and MRI research. Based in Hyderabad, Pakistan and open to full-time roles.',
}

export function siteOrigin(env) {
  const domain =
    (env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL) || env.SITE_URL
  if (!domain && env.VERCEL_ENV === 'production')
    throw Error(
      'Missing Vercel production domain. Enable system environment variables or provide SITE_URL.',
    )
  if (!domain) return 'http://localhost:4173'
  const u = new URL(domain)
  if (u.protocol !== 'https:' || u.username || u.password || u.pathname !== '/' || u.search || u.hash)
    throw Error('SITE_URL must be an HTTPS origin')
  return u.origin
}

function metadata(origin, project, preview) {
  const path = project ? projectPath(project.id) : '/'
  const url = origin + path
  const title = project
    ? project.name + (topics[project.id] ? ' – ' + topics[project.id] : '') + ' | Shaqran Hussain'
    : home.title
  const description = project ? summaries[project.id] : home.description
  const person = {
    '@type': 'Person',
    '@id': origin + '/#person',
    name: profile.name,
    url: origin + '/',
    sameAs: [profile.github, profile.linkedin],
    homeLocation: { '@type': 'Place', name: profile.location },
    knowsAbout: ['Python', 'SQL', 'Power BI', 'Machine learning', 'Data analysis'],
  }
  const site = {
    '@type': 'WebSite',
    '@id': origin + '/#website',
    url: origin + '/',
    name: 'Shaqran Hussain',
    inLanguage: 'en',
    publisher: { '@id': person['@id'] },
  }
  const page = {
    '@type': project ? 'WebPage' : 'ProfilePage',
    '@id': url + '#page',
    url,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': site['@id'] },
    mainEntity: { '@id': person['@id'] },
  }
  const graph = [person, site, page]
  if (project) {
    const work = {
      '@type': project.id === 'mri' ? 'Report' : 'CreativeWork',
      '@id': url + '#work',
      name: project.name,
      headline: project.heading,
      description,
      url,
      author: { '@id': person['@id'] },
      keywords: project.tools.split(' – '),
    }
    if (project.image) work.image = origin + '/' + project.image
    if (project.repo) work.sameAs = profile.github + '/' + project.repo
    page.mainEntity = { '@id': work['@id'] }
    graph.push(work, {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Portfolio', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: project.name, item: url },
      ],
    })
  } else {
    graph.push({
      '@type': 'ItemList',
      name: 'Projects by Shaqran Hussain',
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.name,
        url: origin + projectPath(p.id),
      })),
    })
  }
  const image = origin + '/share.png'
  const imageAlt = 'Shaqran Hussain – Python, applied AI and data science'
  const named = {
    description,
    author: profile.name,
    robots: preview ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': imageAlt,
  }
  const og = {
    type: project ? 'article' : 'website',
    title,
    description,
    url,
    site_name: 'Shaqran Hussain',
    locale: 'en_PK',
    image,
    'image:width': '1200',
    'image:height': '630',
    'image:alt': imageAlt,
  }
  return [
    '<title>' + escape(title) + '</title>',
    '<link rel="icon" href="/favicon.svg">',
    '<meta name="theme-color" content="#090f11">',
    '<link rel="canonical" href="' + escape(url) + '">',
    ...Object.entries(named).map(([key, v]) => '<meta name="' + key + '" content="' + escape(v) + '">'),
    ...Object.entries(og).map(
      ([key, v]) => '<meta property="og:' + key + '" content="' + escape(v) + '">',
    ),
    '<script type="application/ld+json">' +
      JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') +
      '</script>',
  ].join('\n')
}

function directory() {
  return (
    '<details class="case-index"><summary>Browse all project write-ups</summary><ul>' +
    projects
      .map(
        (p) =>
          '<li><a href="' +
          projectPath(p.id) +
          '">' +
          escape(p.name) +
          '</a><p>' +
          escape(p.heading) +
          '</p></li>',
      )
      .join('') +
    '</ul></details>'
  )
}

function projectPage(p, head) {
  const source = p.repo ? profile.github + '/' + p.repo : p.link
  const related = projects
    .filter((other) => other.id !== p.id && other.groups.some((g) => p.groups.includes(g)))
    .slice(0, 2)
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head}
<style>
@font-face{font-family:Jakarta;src:url(/jakarta.woff2);font-weight:200 800;font-display:swap}
*{box-sizing:border-box}
body{margin:0;background:#090f11;color:#f0f6f3;font:500 1rem/1.8 Jakarta,Arial,sans-serif}
main,nav,footer{width:min(88%,860px);margin:auto}
nav,footer{display:flex;align-items:center;gap:20px;flex-wrap:wrap;padding:24px 0}
nav{border-bottom:1px solid #294340;justify-content:space-between}
nav a{display:flex;align-items:center;gap:14px;text-decoration:none}
a{color:#88e9c2;text-underline-offset:5px}
a:hover{color:white}a:focus-visible{outline:2px solid #88e9c2;outline-offset:5px}
main{padding:clamp(32px,6vw,76px) 0}
h1,h2{line-height:1.13;letter-spacing:-.04em;overflow-wrap:anywhere}
h1{font-size:clamp(2.25rem,6vw,4.6rem);margin:14px 0 24px}
h2{font-size:clamp(1.45rem,3vw,2.2rem);margin-top:1.75em}
p{max-width:72ch;color:#c1d1ce;overflow-wrap:anywhere}
.tools{color:#88e9c2;font:14px/1.6 monospace}
.lead{font-size:clamp(18px,2.3vw,23px)}
figure{margin:32px 0;background:#132323;border-radius:16px;padding:clamp(8px,2vw,22px)}
figure img{display:block;width:100%;height:auto;max-height:510px;object-fit:contain}
footer{border-top:1px solid #294340;padding-bottom:48px}
</style></head>
<body><nav aria-label="Breadcrumb"><a href="/"><img src="/favicon.svg" width="44" height="44" alt="">Shaqran Hussain</a><a href="/#projects">Projects</a></nav>
<main><article>
<div class="tools">${escape(p.tools)}</div>
<h1>${escape(p.name)}</h1>
<p class="lead">${escape(p.problem)}</p>
<a href="/#${p.id}">${p.id === 'citypulse' ? 'Compare pickups by hour' : 'View in portfolio'}</a>
${p.image ? '<figure><a href="/' + p.image + '"><img src="/' + p.image + '" alt="' + escape(p.name + ' – ' + p.heading) + '"></a></figure>' : ''}
<h2>${escape(p.heading)}</h2>
<p>${escape(p.solution)}</p><p>${escape(p.outcome)}</p>
<h2>Methods and limitations</h2>
${projectNotes(p.id)}
${source ? '<p><a href="' + escape(source) + '">' + (p.repo ? 'View code on GitHub' : 'Read the project update') + '</a></p>' : ''}
</article>
<h2>Related work</h2>
${related.map((q) => '<p><a href="' + projectPath(q.id) + '">' + escape(q.name) + '</a> – ' + escape(q.heading) + '</p>').join('')}
</main><footer><a href="/#contact">Contact Shaqran</a><a href="/resume.pdf">Résumé</a></footer></body></html>`
}

export function seoPages(origin, preview = false) {
  const entries = new Map()
  for (const p of projects) {
    const head = metadata(origin, p, preview)
    const html =
      p.id === 'mri'
        ? readFileSync(new URL('../public/neuroqual.html', import.meta.url), 'utf8').replace(
            /<title>.*?<\/title>/,
            head,
          )
        : projectPage(p, head)
    entries.set(projectPath(p.id), html)
  }
  const urls = ['/', ...entries.keys()]
  entries.set(
    '/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((path) => '  <url><loc>' + escape(origin + path) + '</loc></url>').join('\n') +
      '\n</urlset>\n',
  )
  entries.set('/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n')
  return {
    entries,
    home(html) {
      return html
        .replace('<!-- site-head -->', () => metadata(origin, null, preview))
        .replace('<!-- project-directory -->', directory)
    },
  }
}

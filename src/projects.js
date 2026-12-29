import { beginSwitch } from './transitions.js'
import { projectPath } from './paths.js'
import { showcase } from './rail.js'
import { projectNotes } from './notes.js'
import { profile, projects, categories } from './content.js'
import { zones } from './zones.js'
const $ = (s) => document.querySelector(s)
const feature = $('.feature')
const featured = ['citypulse', 'edumind', 'helpdesknet', 'psl', 'mri', 'skypulse'].map((id) =>
  projects.find((p) => p.id === id),
)
const descriptions = {
  citypulse: '48.7M taxi records',
  edumind: 'OpenHack ’25 – 1st place',
  helpdesknet: 'MUET – 2nd of 54 teams',
  psl: '357 cricket matches',
  mri: '52,350 research images',
  skypulse: '12 cities in Pakistan',
}
const rail = $('#list'),
  story = $('#story'),
  preview = $('#preview')
const projectStrip = showcase(rail, $('.feature'))
const illustrations = {
  edumind: '<div class="book"><i></i><i></i><i></i><strong>EduMind<span>✦</span></strong></div>',
  superstore:
    '<pre>SELECT Category,\n  SUM(Sales),\n  SUM(Profit)\nFROM superstore\nGROUP BY Category</pre>',
  brazil: '<strong>BR <span>→</span> SQL</strong>',
  hr: '<div class="donut"></div><strong>16.1% attrition</strong>',
  mri: '<div class="slices"></div>',
  goog: '<div class="wave"></div>',
}
let subset = featured,
  current = 0
function select(container, n) {
  Array.from(container.children).forEach((b, i) => b.setAttribute('aria-pressed', i === n))
}
function show(index, manual = false, filterDirection = 0) {
  const finish = beginSwitch(feature, manual ? index - current : filterDirection)
  current = (index + subset.length) % subset.length
  const { id, name, tools, heading, problem, solution, outcome, image, repo, link } = subset[current]
  if (manual) {
    history.replaceState(null, '', '#' + id)
  }
  rail
    .querySelectorAll('button')
    .forEach((button, i) => button.setAttribute('aria-pressed', i % subset.length === current))
  story.innerHTML = `<div><small>${descriptions[id] || 'Project overview'}</small><h3>${name}</h3><h4>${heading}</h4><p>${problem}</p>
 <div class="work-tags">${tools
   .split(' – ')
   .map((tool) => '<span>' + tool + '</span>')
   .join('')}</div>
 <details><summary>Methods &amp; evidence</summary><p>${solution}</p><p>${outcome}</p>${projectNotes(id)}</details>
 <a class="write-up" href="${projectPath(id)}">${id === 'mri' ? 'Read research report' : 'Read project write-up'}</a>
 ${repo ? `<a href="${profile.github}/${repo}">View repository</a>` : link ? `<a href="${link}">View project update</a>` : ''}</div>`
  const source = story.querySelector(':scope > div > a:not(.write-up)')
  if (source) source.dataset.project = id
  preview.className = id
  if (id === 'citypulse') {
    if (chartObserver) preview.replaceChildren()
    else renderChart()
  } else {
    preview.innerHTML = image
      ? `<a href="/${image}" aria-label="Open ${name} preview – ${heading}"><img loading="lazy" src="/${image}" alt="${name} – ${heading}"></a>`
      : `<div aria-hidden="true">${illustrations[id]}</div>`
  }
  finish(feature)
}
function renderChart() {
  preview.innerHTML =
    '<figure class="demand"><figcaption>Observed vs forecast pickups</figcaption><p>Hourly averages – Nov–Dec 2025, NYC</p><div class="keys">Observed <span>LightGBM forecast</span></div><div class="bars" aria-hidden="true"></div><label>Zone <select aria-label="CityPulse neighborhood">' +
    Object.keys(zones)
      .map((n) => '<option>' + n + '</option>')
      .join('') +
    '</select></label><label>Hour <input aria-label="Hour in New York" type="range" min="0" max="23" value="18"></label><output></output><p>Historical test data. Prediction intervals were not recorded for demand.</p></figure>'
  const slider = preview.querySelector('input'),
    zone = preview.querySelector('select')
  function refresh() {
    const data = zones[zone.value],
      hour = Number(slider.value)
    const max = Math.max(...data.flat())
    preview.querySelector('.bars').innerHTML = data
      .map(
        ([a, b], i) =>
          '<div class="' +
          (i === hour ? 'chosen' : '') +
          '"><i style="height:' +
          (100 * a) / max +
          '%"></i><i style="height:' +
          (100 * b) / max +
          '%"></i></div>',
      )
      .join('')
    const [a, b, c] = data[hour]
    const time = slider.value.padStart(2, '0') + ':00'
    slider.setAttribute('aria-valuetext', time + ' New York time')
    preview.querySelector('output').textContent =
      time + ' – Observed ' + a + ' / Forecast ' + b + ' / Prior week ' + c
  }
  slider.oninput = zone.onchange = refresh
  refresh()
}
let activeFilter
function filter(n, selected) {
  const direction = n - activeFilter
  activeFilter = n
  select($('.filters'), n)
  subset = n === 0 ? featured : n === 1 ? projects : projects.filter((p) => p.groups.includes(n - 1))
  projectStrip.titles(
    subset.map(({ name }) => name),
    show,
  )
  show(selected ? subset.indexOf(selected) : 0, false, direction)
}
;['Featured', ...categories].forEach((label, n) => {
  const b = document.createElement('button')
  b.textContent = label
  b.onclick = () => {
    history.replaceState(null, '', '#projects')
    filter(n)
  }
  $('.filters').append(b)
})
rail.onkeydown = (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  show({ ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: subset.length - 1 }[e.key], true)
  rail.querySelectorAll('button')[current].focus()
}
let touch
$('.feature').addEventListener(
  'touchstart',
  (e) => {
    touch = e.target.closest('figure,button,input,summary') ? null : e.touches[0]
  },
  { passive: true },
)
$('.feature').addEventListener('touchend', (e) => {
  if (!touch) return
  const end = e.changedTouches[0],
    dx = touch.clientX - end.clientX
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.clientY - touch.clientY))
    show(current + Math.sign(dx), true)
  touch = null
})
function openProject() {
  const project = projects.find((p) => '#' + p.id === location.hash)
  if (!project) return false
  filter(featured.includes(project) ? 0 : 1, project)
  $('#projects').scrollIntoView()
  return true
}
// The range input and select can force the entire offscreen project into
// the initial layout. Prepare them before scrolling or tabbing into the card.
let chartObserver
const section = $('#projects')
function prepareChart() {
  if (!chartObserver) return
  chartObserver.disconnect()
  chartObserver = null
  section.removeEventListener('focusin', prepareChart)
  if (preview.classList.contains('citypulse')) renderChart()
}
if (!location.hash || location.hash === '#home') {
  chartObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) prepareChart()
    },
    { rootMargin: '900px 0px' },
  )
  chartObserver.observe(section)
  section.addEventListener('focusin', prepareChart)
}
if (!openProject()) filter(0)
addEventListener('hashchange', openProject)

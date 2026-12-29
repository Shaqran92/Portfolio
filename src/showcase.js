import { beginSwitch } from './transitions.js'
import { showcase } from './rail.js'
const $ = (selector) => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export function skillTiles(group) {
  return (
    '<ul class="tiles">' +
    group
      .split(', ')
      .map((name) => {
        const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '')
        return `<li><span class="skill-icon" aria-hidden="true"><i></i><svg><use href="/skills.svg#${slug}"/></svg></span>${name}</li>`
      })
      .join('') +
    '</ul>'
  )
}

const courses = [
  ['ml', 'Machine Learning', 'FlyRank AI', 'Nov 2026', 'FR-D11-24318-CCE67'],
  ['fluency', 'AI Fluency', 'FlyRank AI', 'Nov 2026', 'FR-D11-91A39-42BE5'],
  [
    'deloitte',
    'Deloitte Australia Data Analytics Job Simulation',
    'Forage',
    'Jun 2026',
    'iZFvy4PZHD6DCFxcs',
  ],
  ['meta', 'Programming in Python', 'Meta', 'Dec 2025', 'X3L08ISHXBQ0'],
  ['ibm', 'Data Science', 'IBM', 'Nov 2025', '5BJPRC9ZY71B'],
  ['advanced', 'Advanced Data Analytics', 'Google', 'Oct 2025', 'WQJ9OPWO34LM'],
  ['analytics', 'Data Analytics', 'Google', 'Aug 2025', 'P8BEC52HJZK4'],
]
const rail = $('#issuers'),
  slides = $('#slides')
let current = 0
const carousel = showcase(rail, slides, () => select(current + 1))
carousel.titles(
  courses.map(([, name]) => name),
  select,
)
courses.forEach(([file, name, issuer, date, id], i) => {
  const url =
    issuer === 'FlyRank AI'
      ? 'https://internship.flyrank.ai/verify?id=' + id
      : issuer === 'Forage'
        ? 'https://cdn.theforage.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_6a2484131a8fed9e622f75e8_1780819701782_completion_certificate.pdf'
        : 'https://www.coursera.org/account/accomplishments/' +
          (issuer === 'Meta' ? 'verify/' : 'professional-cert/') +
          id
  slides.insertAdjacentHTML(
    'beforeend',
    `<article inert><a class="certificate-image" href="/${file}.pdf"><img loading="lazy" src="/${file}.jpg" alt="${issuer} ${name} certificate for Shaqran Hussain"></a><div><div class="label">${issuer} – ${date}</div><h3>${name}${i >= 4 ? ' Professional Certificate' : ''}</h3><p>Credential ID – ${id}</p><a href="/${file}.pdf">View certificate</a><a href="${url}">Verify credential ↗</a></div></article>`,
  )
})
function select(index, manual = false) {
  current = (index + courses.length) % courses.length
  rail
    .querySelectorAll('button')
    .forEach((b, i) => b.setAttribute('aria-pressed', i % courses.length === current))
  Array.from(slides.children).forEach((slide, i) => {
    slide.inert = i !== current
    slide.hidden = slide.inert
  })
  if (manual && !rail.classList.contains('moving'))
    rail
      .querySelectorAll('button')
      [current].scrollIntoView({ inline: 'center', block: 'nearest', container: 'nearest' })
  if (carousel.visible && !reduced.matches && slides.children[current].animate)
    slides.children[current].animate(
      [
        { opacity: 0.2, transform: 'translateX(35px)' },
        { opacity: 1, transform: 'translateX(0)' },
      ],
      { duration: 450 },
    )
  carousel.schedule()
}
let start
slides.ontouchstart = (e) => {
  start = e.touches[0].clientX
}
slides.ontouchend = (e) => {
  const dx = start - e.changedTouches[0].clientX
  if (Math.abs(dx) > 40) select(current + Math.sign(dx), true)
}
select(0)

const tabs = [...document.querySelectorAll('.bio-nav a')]
const panels = tabs.map((tab) => $(tab.hash))
$('.bio-nav').setAttribute('role', 'tablist')
tabs.forEach((tab, i) => {
  tab.id = 'tab-' + panels[i].id
  tab.setAttribute('role', 'tab')
  tab.setAttribute('aria-controls', panels[i].id)
  panels[i].setAttribute('role', 'tabpanel')
  panels[i].setAttribute('aria-labelledby', tab.id)
  panels[i].tabIndex = 0
  tab.addEventListener('click', (event) => {
    event.preventDefault()
    history.replaceState(null, '', tab.hash)
    setBio(i,true)
  })
  tab.onkeydown = (event) => {
    const n = tabs.length
    const dest = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[event.key]
    if (dest === undefined) return
    event.preventDefault()
    tabs[dest].click()
    tabs[dest].focus()
  }
})
let selectedBio
function setBio(selected, animate = false) {
  if (selected === selectedBio) return
  const finish = beginSwitch(animate && panels[selectedBio], selected - selectedBio)
  selectedBio = selected
  tabs.forEach((tab, i) => {
    tab.tabIndex = i === selected ? 0 : -1
    tab.setAttribute('aria-selected', i === selected)
    panels[i].hidden = i !== selected
  })
  finish(panels[selected])
}
function syncBio() {
  const i = tabs.findIndex((tab) => tab.hash === location.hash)
  if (i >= 0 || location.hash === '#about') setBio(Math.max(i, 0))
  if (i >= 0) $('#about').scrollIntoView()
}
setBio(0)
syncBio()
addEventListener('hashchange', syncBio)

import { beginSwitch } from './src/transitions.js'
import './src/showcase.css'
import { skillTiles } from './src/showcase.js'
import { profile, skills, levels } from './src/content.js'
import { paths } from './src/icons.js'
import './src/projects.js'
import './src/work.css'
import './src/services.css'
import './src/core.js'
import './src/core.css'
import { wireServices } from './src/contact.js'

const $ = (selector) => document.querySelector(selector)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const mainAction = $('.actions .primary')
mainAction.onpointermove = (event) => {
  if (motion.matches || event.pointerType !== 'mouse') return
  const rect = mainAction.getBoundingClientRect()
  mainAction.style.translate =
    (event.clientX - rect.left - rect.width / 2) * 0.055 +
    'px ' +
    (event.clientY - rect.top - rect.height / 2) * 0.08 +
    'px'
}
mainAction.onpointerleave = () => (mainAction.style.translate = '')
wireServices()
$('#email').textContent = profile.email
$('#email').href = 'mailto:' + profile.email
$('#location').textContent = profile.location
for (const links of document.querySelectorAll('.links')) {
  links.innerHTML = `<a href="${profile.github}"><b data-icon="github"></b>GitHub</a><a href="${profile.linkedin}"><b data-icon="linkedin"></b>LinkedIn</a>`
}
for (const el of document.querySelectorAll('[data-icon]')) {
  el.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[el.dataset.icon]}"/></svg>`
}
const menu = $('#menu')
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  $('nav').classList.toggle('open', open)
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (e) => {
  if (!e.target.closest('#menu')) toggle(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('nav').classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
})
const links = [...document.querySelectorAll('nav a')]
function trackNavigation() {
  const guide = Math.round(innerHeight * 0.35)
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        for (const link of links) {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location')
          else link.removeAttribute('aria-current')
        }
      }
    },
    { rootMargin: `-${guide}px 0px -${innerHeight - guide - 1}px 0px` },
  )
  observer.observe($('#home'))
  links.forEach((link) => observer.observe($(link.hash)))
  return observer
}
let navObserver
// Wait for the first layout before measuring the navigation guide.
const layoutObserver = new ResizeObserver(() => {
  layoutObserver.disconnect()
  navObserver = trackNavigation()
})
layoutObserver.observe(document.documentElement)
addEventListener('resize', () => {
  if (!navObserver) return
  navObserver.disconnect()
  navObserver = trackNavigation()
})
function buttons(container, labels, callback) {
  container.replaceChildren()
  labels.forEach((label, i) => {
    const button = document.createElement('button')
    button.textContent = label
    button.onclick = () => callback(i)
    container.append(button)
  })
}
function mark(container, index) {
  Array.from(container.children).forEach((el, i) => el.setAttribute('aria-pressed', i === index))
}
const evidence = [
  ['citypulse', 'Python forecasting with CityPulse'],
  ['psl', 'Power BI match analysis in PSL Pulse'],
  ['helpdesknet', 'Text classification in HelpDeskNet'],
  ['mri', 'Image quality evaluation in NeuroQual-AI'],
  ['citypulse', 'Offline error monitoring in CityPulse'],
  ['brazil', 'MySQL reporting for Brazilian commerce'],
  ['edumind', 'PyQt6 and SQLite in EduMind'],
]
let selectedSkill
function showSkill(index) {
  if (selectedSkill === index) return
  const finish = beginSwitch($('#abilities'), index - selectedSkill)
  selectedSkill = index
  const domains = $('#domains')
  mark(domains, index)
  if (domains.dataset.ready)
    domains.children[index].scrollIntoView({
      block: 'nearest',
      inline: 'center',
      container: 'nearest',
      behavior: motion.matches ? 'instant' : 'smooth',
    })
  domains.dataset.ready = 'true'
  const [name, ...groups] = skills[index]
  $('#abilities').innerHTML =
    `<div><h3>${name}</h3><p class="evidence"><a href="#${evidence[index][0]}">${evidence[index][1]}</a></p>${groups.map((group, i) => (group ? `<h4>${levels[i]}</h4>${skillTiles(group)}` : '')).join('')}</div>`
  finish($('#abilities'))
}
buttons(
  $('#domains'),
  skills.map((row) => row[0]),
  showSkill,
)
showSkill(0)

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    if (!motion.matches && entry.target.animate)
      entry.target.animate(
        [
          { opacity: 0.35, transform: 'translateY(22px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 580, easing: 'ease-out' },
      )
    if (!entry.target.matches('.feature,.explorer')) observer.unobserve(entry.target)
  }
})
document
  .querySelectorAll('h2,.columns:not(.bio-panel),.feature,.service-card,.explorer,.podium article')
  .forEach((el) => observer.observe(el))
import './src/viewer.js'

import { projects } from './content.js'

const viewer = document.querySelector('#viewer')
const title = viewer.querySelector('h3')
const body = viewer.querySelector('.viewer-body')
const action = viewer.querySelector('.viewer-link')
const close = viewer.querySelector('button')
close.onclick = () => viewer.close()
viewer.onclick = (e) => {
  if (e.target === viewer) viewer.close()
}
viewer.onclose = () => body.replaceChildren()

function imagePreview(src, alt) {
  const zoom = document.createElement('button')
  zoom.className = 'zoom'
  zoom.setAttribute('aria-label', 'Enlarge preview')
  zoom.onclick = () => {
    const large = zoom.classList.toggle('large')
    zoom.setAttribute('aria-label', large ? 'Fit preview' : 'Enlarge preview')
  }
  const image = new Image()
  image.alt = alt
  image.src = src
  zoom.append(image)
  body.append(zoom)
}
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const link = event.target.closest(
    '#experience a[href$=".pdf"], .podium a[href$=".pdf"], #slides a[href^="/"], #preview a, #story a[data-project]',
  )
  if (!link) return
  event.preventDefault()
  const project = projects.find((p) => p.id === link.dataset.project)
  action.href = link.href
  body.replaceChildren()
  if (project) {
    title.textContent = project.name
    if (project.image) imagePreview('/' + project.image, project.name)
    for (const text of [project.heading, project.solution, project.outcome, project.tools]) {
      const p = document.createElement('p')
      p.textContent = text
      body.append(p)
    }
    action.removeAttribute('download')
    action.target = '_blank'
    action.rel = 'noopener'
    action.textContent = project.repo ? 'Open on GitHub' : 'Open on LinkedIn'
  } else {
    const pdf = link.pathname.endsWith('.pdf')
    title.textContent =
      link.closest('article')?.querySelector('h3').textContent ||
      document.querySelector('#story h3').textContent
    imagePreview(link.pathname.replace(/\.pdf$/, '.jpg'), title.textContent)
    action.download = ''
    action.removeAttribute('target')
    action.textContent = pdf ? 'Download PDF' : 'Download image'
  }
  viewer.showModal()
  body.scrollTop = 0
  document.dispatchEvent(new Event('preview-open'))
})

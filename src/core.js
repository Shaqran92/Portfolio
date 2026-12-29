import { renderer } from './renderer.js'
let canvas = document.querySelector('#core')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let paused = reduce.matches,
  visible = false,
  draw,
  frame = 0,
  previous = 0,
  elapsed = 0
let x = 0,
  y = 0,
  tx = 0,
  ty = 0
let pointer
function request() {
  if (!frame && draw && visible && !document.hidden) frame = requestAnimationFrame(update)
}
function update(now) {
  frame = 0
  if (!visible || document.hidden) return
  const dt = Math.min(0.13, (now - previous) / 1000)
  if (dt < 0.022 && !paused) {
    request()
    return
  }
  if (pointer) {
    const r = canvas.getBoundingClientRect()
    tx = clamp((pointer.clientX - r.left - r.width * 0.5) / (r.width * 0.65))
    ty = clamp((pointer.clientY - r.top - r.height * 0.39) / (r.height * 0.62))
    pointer = null
  }
  previous = now
  if (!paused) elapsed += dt
  const factor = paused ? 1 : 1 - Math.exp(-dt * 7)
  x += (tx - x) * factor
  y += (ty - y) * factor
  draw(
    0.24 + y * 0.85 + 0.16 * Math.sin(elapsed * 0.42),
    x * 0.95 + 0.24 * Math.sin(elapsed * 0.32),
    0.26 + elapsed * 0.1,
    0.045 * Math.sin(elapsed * 1.1),
  )
  if (!paused) request()
}
reduce.onchange = () => {
  paused = reduce.matches
  request()
}
const clamp = (x) => Math.min(1, Math.max(-1, x))
function follow(event) {
  pointer = event
  request()
}

window.onpointermove = (e) => {
  if (visible && ((!paused && e.pointerType === 'mouse') || canvas.hasPointerCapture(e.pointerId)))
    follow(e)
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  follow(e)
}
document.documentElement.onpointerleave = () => {
  pointer = null
  if (!paused) tx = ty = 0
}
canvas.onlostpointercapture = (e) => {
  if (!paused && e.pointerType !== 'mouse') {
    pointer = null
    tx = ty = 0
  }
}
canvas.onkeydown = (e) => {
  if (!e.key.startsWith('Arrow')) return
  pointer = null
  e.preventDefault()
  tx = clamp(tx + (e.key === 'ArrowLeft' ? -0.4 : e.key === 'ArrowRight' ? 0.4 : 0))
  ty = clamp(ty + (e.key === 'ArrowUp' ? -0.4 : e.key === 'ArrowDown' ? 0.4 : 0))
  request()
}
document.addEventListener('visibilitychange', request)
const visibility = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  if (visible && !draw) init()
  request()
})
const compact = matchMedia('(max-width: 650px)').matches
let worker,
  busy = false,
  pending,
  size = 600
function drawAsync(...args) {
  if (busy) {
    pending = args
    return
  }
  pending = null
  busy = true
  worker.postMessage({ size, args })
}
function fallback() {
  worker?.terminate()
  worker = null
  const replacement = canvas.cloneNode(false)
  for (const key of ['onpointerdown', 'onlostpointercapture', 'onkeydown'])
    replacement[key] = canvas[key]
  visibility.disconnect()
  resize.disconnect()
  canvas.replaceWith(replacement)
  canvas = replacement
  canvas.width = canvas.height = size
  init(false)
  visibility.observe(canvas)
  resize.observe(canvas)
}
function init(useWorker = true) {
  if (useWorker && canvas.transferControlToOffscreen && window.Worker) {
    try {
      worker = new Worker(new URL('./knot.worker.js', import.meta.url), { type: 'module' })
      worker.onerror = (event) => {
        event.preventDefault()
        fallback()
      }
      worker.onmessage = () => {
        busy = false
        if (pending && visible && !document.hidden) {
          const args = pending
          pending = null
          drawAsync(...args)
        }
      }
      const surface = canvas.transferControlToOffscreen()
      worker.postMessage({ surface, compact }, [surface])
      draw = drawAsync
      request()
    } catch {
      fallback()
    }
    return
  }
  try {
    draw = renderer(canvas, compact)
  } catch {
    canvas.hidden = true
    canvas.parentElement.hidden = true
    return
  }
  request()
}
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault()
  cancelAnimationFrame(frame)
  frame = 0
  draw = null
})
canvas.addEventListener('webglcontextrestored', () => init(false))
const resize = new ResizeObserver(([entry]) => {
  size = Math.min(1400, Math.round(entry.contentRect.width * Math.min(2, devicePixelRatio)))
  if (!size) return
  if (!worker && canvas.width !== size) canvas.width = canvas.height = size
  if (!draw && visible) init()
  else request()
})
visibility.observe(canvas)
resize.observe(canvas)

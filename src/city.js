import { demand } from '../assets/demand.js'
// Orthographic projection of the CityPulse zone grid. Heights use a square-root scale.
export function mountCity(root) {
  const canvas = root.querySelector('.model canvas')
  const ctx = canvas.getContext('2d')
  const slider = root.querySelector('[type=range]')
  const tip = root.querySelector('#tip')
  const play = root.querySelector('#play')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let angle = 0.65
  let hour = 18
  let timer, drag, frame
  let hits = []
  const blocks = demand.cells.map(([x, y, id]) => ({
    x,
    y,
    id,
    height: reduced.matches ? Math.sqrt(demand.zones[id][1][hour]) : 0,
  }))

  function polygon(points, color) {
    const path = new Path2D()
    points.forEach(([x, y]) => path.lineTo(x, y))
    path.closePath()
    ctx.fillStyle = color
    ctx.fill(path)
    return path
  }

  function draw() {
    const size = canvas.width / 600
    ctx.setTransform(size, 0, 0, size, 0, 0)
    ctx.clearRect(0, 0, 600, 480)
    const cos = Math.cos(angle),
      sin = Math.sin(angle)
    const project = (x, y) => [300 + 11.6 * (x * cos - y * sin), 282 + 6.7 * (x * sin + y * cos)]
    ctx.strokeStyle = '#53969255'
    ctx.setLineDash([4, 6])
    for (const radius of [277, 294]) {
      ctx.beginPath()
      ctx.ellipse(300, 282, radius, radius * 0.58, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.setLineDash([])
    const sorted = blocks.map((block) => ({ block, center: project(block.x, block.y) }))
    sorted.sort((a, b) => a.center[1] - b.center[1])
    hits = []
    let moving = false
    for (const { block } of sorted) {
      const { x, y, id } = block
      const target = Math.sqrt(demand.zones[id][1][hour])
      const delta = target - block.height
      if (Math.abs(delta) > 0.025 && !reduced.matches) {
        block.height += delta * 0.12
        moving = true
      } else block.height = target
      const strength = block.height / 23
      const height = 3 + block.height * 8.2
      const warm = strength > 0.75
      const color = (light) => (warm ? 'hsl(19 92% ' + light + '%)' : 'hsl(178 47% ' + light + '%)')
      const light = warm ? 71 : 87 - strength * 65
      const corners = [
        [-0.46, -0.46],
        [0.46, -0.46],
        [0.46, 0.46],
        [-0.46, 0.46],
      ]
      const base = corners.map(([dx, dy]) => project(x + dx, y + dy))
      const top = base.map(([u, v]) => [u, v - height])
      const path = new Path2D()
      for (let i = 0; i < 4; i++) {
        const next = (i + 1) % 4
        if (base[i][0] > base[next][0]) {
          path.addPath(
            polygon(
              [base[i], base[next], top[next], top[i]],
              color(light - (base[i][1] > base[next][1] ? 24 : 14)),
            ),
          )
        }
      }
      path.addPath(polygon(top, color(light)))
      hits.push({ path, id })
    }
    if (moving) schedule()
  }
  function schedule() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(draw)
  }
  new ResizeObserver(([entry]) => {
    canvas.width = Math.round(entry.contentRect.width * Math.min(devicePixelRatio, 2))
    canvas.height = Math.round(entry.contentRect.height * Math.min(devicePixelRatio, 2))
    schedule()
  }).observe(canvas)
  function inspect(event) {
    const rect = canvas.getBoundingClientRect()
    const x = ((event.clientX - rect.left) * 600) / rect.width
    const y = ((event.clientY - rect.top) * 600) / rect.width
    ctx.resetTransform()
    const hit = hits.findLast((item) => ctx.isPointInPath(item.path, x, y))
    tip.hidden = !hit
    if (hit) {
      const [name, values] = demand.zones[hit.id]
      tip.textContent =
        name + ' · ' + values[hour] + ' avg. pickups at ' + root.querySelector('#time').value
    }
  }
  canvas.onpointerdown = (e) => {
    drag = { start: e.clientX, angle }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag) return inspect(e)
    tip.hidden = true
    angle = drag.angle + (e.clientX - drag.start) / 120
    schedule()
  }
  canvas.onpointerup = (e) => {
    if (drag && Math.abs(e.clientX - drag.start) < 5) inspect(e)
    drag = null
  }
  canvas.onpointercancel = () => (drag = null)
  canvas.onpointerleave = (e) => {
    if (e.pointerType === 'mouse') tip.hidden = true
  }
  canvas.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    angle += e.key === 'ArrowRight' ? 0.15 : -0.15
    tip.hidden = true
    schedule()
  }
  function changeHour() {
    tip.hidden = true
    hour = Number(slider.value)
    root.querySelector('#time').value = String(hour).padStart(2, '0') + ':00'
    schedule()
  }
  function stopPlayback() {
    clearInterval(timer)
    timer = null
    play.textContent = '▶'
    play.setAttribute('aria-label', 'Play hourly changes')
  }
  slider.oninput = () => {
    stopPlayback()
    changeHour()
  }
  play.onclick = () => {
    if (timer) return stopPlayback()
    play.textContent = 'Ⅱ'
    play.setAttribute('aria-label', 'Pause hourly changes')
    timer = setInterval(() => {
      slider.value = (hour + 1) % 24
      changeHour()
    }, 1350)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPlayback()
  })
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stopPlayback()
  }).observe(canvas)
}

// Project a family of 3D cross sections, painting the farthest ones first.
const { sin, cos, PI } = Math
const tau = PI * 2
export function studio(canvas, request) {
  const ctx = canvas.getContext('2d')
  new ResizeObserver(() => {
    const size = Math.min(1200, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)))
    canvas.width = canvas.height = size
    request()
  }).observe(canvas)
  const dust = Array.from({ length: 220 }, (_, i) => [
    i * 2.4,
    130 + 154 * ((i * 17.57) % 1),
    0.35 + (i % 9) / 10,
  ])
  const count = innerWidth < 650 ? 100 : 152
  const rings = Array.from({ length: count }, (_, i) => ({ a: (tau * i) / count }))
  const shades = ['#95ffe1', '#53dcbf', '#67ccfa', '#8895ff', '#a8fff1']
  function paint(t, x, y) {
    const phase = t * 0.24
    const tilt = 0.55 + y * 0.64 + 0.12 * sin(phase),
      turn = x * 0.83 + 0.22 * cos(phase)
    const ct = cos(tilt),
      st = sin(tilt),
      cy = cos(turn),
      sy = sin(turn)
    const scale = canvas.width / 600
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
    ctx.clearRect(-300, -300, 600, 600)
    ctx.rotate(-0.49 + 0.07 * sin(phase))
    ctx.fillStyle = '#acffe9'
    for (const [a, r, w] of dust) {
      ctx.globalAlpha = 0.31 + 0.25 * sin(t + a)
      ctx.fillRect(r * cos(a + phase * 0.15), r * sin(a + phase * 0.15), w, w)
    }
    for (const ring of rings) {
      const a = ring.a,
        b = a + phase
      const radius = 149 + 21 * cos(3 * b)
      const px = radius * cos(a),
        py = radius * sin(a),
        pz = 56 * sin(3 * b),
        width = 56 + 22 * sin(2 * b + 0.4)
      const dx = cy * px + sy * pz,
        dz = cy * pz - sy * px
      ring.x = dx
      ring.y = ct * py - st * dz
      ring.z = st * py + ct * dz
      ring.width = width
    }
    for (let i = 0; i < count; i++) {
      const r = rings[i],
        next = rings[(i + 1) % count],
        prev = rings[(i + count - 1) % count]
      const dx = next.x - prev.x,
        dy = next.y - prev.y,
        dz = next.z - prev.z
      r.angle = Math.atan2(dy, dx)
      r.ratio = Math.max(0.055, Math.abs(dz) / Math.hypot(dx, dy, dz))
    }
    ctx.globalAlpha = 1
    for (const r of [...rings].sort((a, b) => a.z - b.z)) {
      const k = 1 + r.z / 1150,
        w = r.width * k,
        light = 0.56 + r.z / 550
      ctx.save()
      ctx.translate(r.x * k, r.y * k)
      ctx.rotate(r.angle)
      const g = ctx.createLinearGradient(0, -w, 0, w)
      const idx = Math.floor((r.a / tau) * 4)
      g.addColorStop(0, shades[idx])
      g.addColorStop(0.28, '#caffef')
      g.addColorStop(0.52, '#337e8a')
      g.addColorStop(0.79, shades[idx + 1])
      g.addColorStop(1, '#a8fff1')
      ctx.beginPath()
      ctx.ellipse(0, 0, w * r.ratio, w, 0, 0, tau)
      ctx.fillStyle = 'rgba(6,22,30,.42)'
      ctx.fill()
      ctx.strokeStyle = g
      ctx.globalAlpha = Math.min(1, light + 0.16)
      ctx.lineWidth = 1.25 + 1.3 * (0.5 + 0.5 * sin(6 * r.a - t * 1.4))
      ctx.stroke()
      ctx.globalAlpha = 0.13
      ctx.lineWidth = 6
      ctx.stroke()
      ctx.restore()
    }
  }
  return paint
}

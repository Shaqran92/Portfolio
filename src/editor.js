import './editor.css'

const files = [...document.querySelectorAll('.files button[aria-pressed]')]
const slider = document.querySelector('#frequency')
const sketch = document.querySelector('#sketch g')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let loops = false

function draw(animate = false) {
  const n = Number(slider.value)
  const lines = [
    '<b>const</b> { sin, cos } = Math',
    '<b>const</b> freq = <i>' + n + '</i>',
    '',
    '<b>function</b> <em>point</em>(t, phase) {',
    loops ? '  <b>const</b> x = cos(t + phase)' : '  <b>const</b> x = t / Math.PI - 1',
    '  <b>return</b> [x, sin(freq*t + phase)]',
    '}',
  ]
  document.querySelector('#code').innerHTML = lines.map(line => '<span>'+line+'</span>').join('')
  const paths = []
  for (let layer = 0; layer < 14; layer++) {
    const phase = layer * .15
    let d = ''
    for (let step = 0; step <= 240; step++) {
      const t = step * Math.PI / 120
      const x = loops ? Math.cos(t + phase) : t / Math.PI - 1
      const y = Math.sin(n * t + phase)
      d += (step ? 'L' : 'M') + (220 + 217*x).toFixed(1) + ' ' + (62 - 54*y).toFixed(1)
    }
    paths.push('<path opacity="'+(.28 + layer*.05)+'" d="'+d+'"/>')
  }
  sketch.innerHTML = paths.join('')
  if (animate && !reduced.matches) {
    sketch.animate([{opacity:.12},{opacity:1}],{duration:320})
  }
}
files.forEach((button,i) => {
  button.onclick = () => {
    loops = Boolean(i)
    files.forEach(b => b.setAttribute('aria-pressed', b === button))
    draw(true)
  }
})
slider.oninput = () => draw()
document.querySelector('#run-demo').onclick = () => {
  slider.value = (Number(slider.value) + Math.floor(Math.random()*8)) % 9 + 1
  draw(true)
}
draw()

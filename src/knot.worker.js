import { renderer } from './renderer.js'
let canvas, draw
self.onmessage = ({ data }) => {
  if (data.surface) {
    canvas = data.surface
    draw = renderer(canvas, data.compact)
    canvas.addEventListener('webglcontextlost', () => {
      throw Error('WebGL context lost')
    })
    return
  }
  if (canvas.width !== data.size) canvas.width = canvas.height = data.size
  draw(...data.args)
  self.postMessage('painted')
}

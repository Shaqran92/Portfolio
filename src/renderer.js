function geometry(compact) {
  const { sin, cos, PI } = Math

  const rings = compact ? 340 : 530
  const strands = compact ? 57 : 86
  const points = new Float32Array((rings * strands + 660) * 4)
  let offset = 0
  function add(x, y, z, light) {
    points[offset++] = x
    points[offset++] = y
    points[offset++] = z
    points[offset++] = light
  }
  function curve(t) {
    const r = 1.13 + 0.51 * cos(3 * t)
    return [r * cos(2 * t), r * sin(2 * t), 0.78 * sin(3 * t)]
  }
  for (let i = 0; i < rings; i++) {
    const t = (i * 2 * PI) / rings
    const center = curve(t)
    const tangent = curve(t + 0.001).map((v, k) => v - center[k])
    const [x, y, z] = tangent.map((v) => v / Math.hypot(...tangent))
    const length = Math.hypot(x, y)
    for (let j = 0; j < strands; j++) {
      const a = (j * 2 * PI) / strands + t * 2
      const radius = 0.37 + 0.09 * sin(5 * t) + 0.045 * cos(6 * a + 3 * t)
      const u = radius * cos(a),
        v = radius * sin(a)
      const brightness = 0.52 + 0.31 * sin(a * 7 + t * 3) + 0.16 * cos(t * 6)
      add(
        center[0] + (-y * u - z * x * v) / length,
        center[1] + (x * u - z * y * v) / length,
        center[2] + length * v,
        brightness,
      )
    }
  }
  for (let i = 0; i < 660; i++) {
    const t = i * 2.4,
      r = 0.6 + 1.68 * Math.random()
    add(r * cos(t), r * sin(t), Math.random() * 2 - 1, Math.random() * 0.5)
  }

  return points
}
function fallback(canvas, points, compact) {
  const { cos, sin } = Math
  const ctx = canvas.getContext('2d')
  return (rx, ry, rz, float) => {
    const size = canvas.width
    ctx.clearRect(0, 0, size, size)
    const scale = size / 4.55
    const step = compact ? 2 : 3
    ctx.fillStyle = '#91ffda'
    const c = cos(rx),
      s = sin(rx),
      a = cos(ry),
      b = sin(ry),
      u = cos(rz),
      v = sin(rz)
    for (let i = 0; i < points.length; i += step * 4) {
      const x = points[i],
        y = points[i + 1],
        z = points[i + 2],
        light = points[i + 3]
      const h = x * u - y * v,
        k = x * v + y * u
      const depth = k * s + (z * a - h * b) * c
      ctx.globalAlpha = Math.min(1, (light + 0.2) * (0.55 + 0.24 * depth))
      const radius = scale * 0.018
      ctx.fillRect(
        size / 2 + (h * a + z * b) * scale,
        size / 2 - (k * c - (z * a - h * b) * s + float) * scale,
        radius,
        radius,
      )
    }
  }
}
export function renderer(canvas, compact) {
  const points = geometry(compact)
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false })
  if (!gl) return fallback(canvas, points, compact)
  const program = gl.createProgram()
  function shader(type, source) {
    const stage = gl.createShader(type)
    gl.shaderSource(stage, source)
    gl.compileShader(stage)
    if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage))
    gl.attachShader(program, stage)
    gl.deleteShader(stage)
  }
  shader(
    gl.VERTEX_SHADER,
    `
 attribute vec4 sampleData;
 uniform vec4 pose;
 uniform float width;
 varying vec3 tint;
 mat2 turn(float a){
   float c=cos(a),s=sin(a);
   return mat2(c,s,-s,c);
 }
 void main(){
   vec3 p=sampleData.xyz;
   p.xy=turn(pose.z)*p.xy;
   p.zx=turn(pose.y)*p.zx;
   p.yz=turn(pose.x)*p.yz;
   p.y+=pose.w;
   float depth=clamp((p.z+1.8)/3.6,0.,1.);
   tint=mix(vec3(.04,.31,.42),vec3(.58,1.,.81),depth)*(.32+.85*sampleData.w);
   gl_PointSize=max(1.2,width*(.0023+.003*depth+.001*sampleData.w));
   gl_Position=vec4(p.xy/2.28,0.,1.);
 }`,
  )
  shader(
    gl.FRAGMENT_SHADER,
    `
 precision mediump float;
 varying vec3 tint;
 void main(){
   float alpha=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(tint,alpha);
 }`,
  )
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const pose = gl.getUniformLocation(program, 'pose')
  const width = gl.getUniformLocation(program, 'width')
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
  const data = gl.getAttribLocation(program, 'sampleData')
  gl.enableVertexAttribArray(data)
  gl.vertexAttribPointer(data, 4, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE)
  return (x, y, z, shift) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform4f(pose, x, y, z, shift)
    gl.uniform1f(width, canvas.width)
    gl.drawArrays(gl.POINTS, 0, points.length / 4)
  }
}

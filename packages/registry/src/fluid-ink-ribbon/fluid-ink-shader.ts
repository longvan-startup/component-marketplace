/** WebGL program wrapper for FluidInkRibbon with clean Canvas2D fallback. */
import { INK_FRAG_SRC, INK_PALETTES, INK_VERT_SRC, type InkPaletteId } from './fluid-ink-glsl'

export { INK_PALETTES, type InkPaletteId }

export interface FluidInkRenderer {
  draw: (opts: {
    time: number
    mx: number
    my: number
    impulse: number
    swirl: number
    palette: InkPaletteId
    light?: boolean
  }) => void
  dispose: () => void
}

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null
}

export function createFluidInkRenderer(canvas: HTMLCanvasElement): FluidInkRenderer {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (gl) {
    const vs = compile(gl, gl.VERTEX_SHADER, INK_VERT_SRC)
    const fs = compile(gl, gl.FRAGMENT_SHADER, INK_FRAG_SRC)
    const prog = vs && fs ? gl.createProgram() : null
    if (prog && vs && fs) {
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW,
        )
        const loc = {
          pos: gl.getAttribLocation(prog, 'a_pos'),
          res: gl.getUniformLocation(prog, 'u_res'),
          time: gl.getUniformLocation(prog, 'u_time'),
          mouse: gl.getUniformLocation(prog, 'u_mouse'),
          impulse: gl.getUniformLocation(prog, 'u_impulse'),
          swirl: gl.getUniformLocation(prog, 'u_swirl'),
          deep: gl.getUniformLocation(prog, 'u_deep'),
          mid: gl.getUniformLocation(prog, 'u_mid'),
          hi: gl.getUniformLocation(prog, 'u_hi'),
          light: gl.getUniformLocation(prog, 'u_light'),
        }
        return {
          draw: ({ time, mx, my, impulse, swirl, palette, light = false }) => {
            const p = INK_PALETTES[palette]
            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.useProgram(prog)
            gl.bindBuffer(gl.ARRAY_BUFFER, buf)
            gl.enableVertexAttribArray(loc.pos)
            gl.vertexAttribPointer(loc.pos, 2, gl.FLOAT, false, 0, 0)
            gl.uniform2f(loc.res, canvas.width, canvas.height)
            gl.uniform1f(loc.time, time)
            gl.uniform2f(loc.mouse, mx, 1 - my)
            gl.uniform1f(loc.impulse, impulse)
            gl.uniform1f(loc.swirl, 0.8 + (swirl / 100) * 1.4)
            gl.uniform3fv(loc.deep, p.deep)
            gl.uniform3fv(loc.mid, p.mid)
            gl.uniform3fv(loc.hi, p.hi)
            gl.uniform1f(loc.light, light ? 1.0 : 0.0)
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
          },
          dispose: () => {
            gl.deleteProgram(prog)
            gl.deleteShader(vs)
            gl.deleteShader(fs)
            if (buf) gl.deleteBuffer(buf)
          },
        }
      }
    }
  }

  const ctx = canvas.getContext('2d')
  return {
    draw: ({ time, mx, my, palette, light = false }) => {
      if (!ctx) return
      const w = canvas.width
      const h = canvas.height
      const [c0, c1, c2] = INK_PALETTES[palette].css
      ctx.fillStyle = light ? '#f4f6fc' : '#04050c'
      ctx.fillRect(0, 0, w, h)
      for (let k = 0; k < 3; k += 1) {
        const cx = w * (0.28 + k * 0.24 + Math.sin(time * 0.7 + k) * 0.08 + (mx - 0.5) * 0.14)
        const cy = h * (0.35 + (k % 2) * 0.3 + Math.cos(time * 0.6 + k) * 0.09 + (my - 0.5) * 0.14)
        const g = ctx.createRadialGradient(cx, cy, w * 0.04, cx, cy, w * 0.48)
        g.addColorStop(0, k === 1 ? c2 : c1)
        g.addColorStop(0.55, c0)
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }
    },
    dispose: () => {},
  }
}

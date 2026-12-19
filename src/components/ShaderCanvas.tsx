'use client'

import { useEffect, useRef } from 'react'

export type ShaderVariant = 'backdrop' | 'hero' | 'orb'

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`

/* Shared helpers: value noise, fbm, and a hard-edged neobrutalist palette. */
const COMMON = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}
// Winter pastel palette; keep in step with the tokens in globals.css.
const vec3 INK = vec3(0.106, 0.141, 0.2);    // #1B2433 navy ink
const vec3 PAPER = vec3(0.953, 0.969, 0.988); // #F3F7FC snow
vec3 palette(float t) {
  vec3 c0 = PAPER;
  vec3 c1 = vec3(0.847, 0.808, 0.965); // #D8CEF6 lilac
  vec3 c2 = vec3(0.961, 0.784, 0.851); // #F5C8D9 blush
  vec3 c3 = vec3(0.686, 0.753, 0.961); // #AFC0F5 periwinkle
  vec3 c4 = vec3(0.741, 0.918, 0.878); // #BDEAE0 frost
  if (t < 0.2) return c0;
  if (t < 0.4) return c1;
  if (t < 0.6) return c2;
  if (t < 0.8) return c4;
  return c3;
}
`

const FRAGMENTS: Record<ShaderVariant, string> = {
  /* Slow domain-warped blobs, posterized into flat bands with ink contour lines and a dot grid. */
  backdrop: COMMON + `
void main() {
  vec2 uv = gl_FragCoord.xy / u_res.y;
  float t = u_time * 0.05;
  vec2 q = vec2(fbm(uv * 1.4 + t), fbm(uv * 1.4 - t + 4.0));
  float f = fbm(uv * 1.2 + 1.8 * q + vec2(t * 0.6, -t));
  float bands = 6.0;
  float b = floor(f * bands) / bands;
  vec3 col = mix(PAPER, palette(fract(b * 1.7 + 0.1)), 0.8);
  float edge = abs(fract(f * bands) - 0.5);
  col = mix(INK, col, smoothstep(0.0, 0.04, 0.5 - edge));
  vec2 g = fract(gl_FragCoord.xy / 22.0) - 0.5;
  col = mix(col, INK, (1.0 - smoothstep(0.06, 0.1, length(g))) * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
`,
  /* Hero window: mouse-bent stripes with chunky halftone dots over flat colour fields. */
  hero: COMMON + `
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec2 m = (u_mouse - 0.5) * vec2(u_res.x / u_res.y, 1.0);
  float d = length(p - m);
  float t = u_time * 0.35;
  float warp = fbm(p * 2.2 + t * 0.4) * 1.6 + 0.6 / (d * 6.0 + 1.0);
  float stripes = sin((p.x + p.y) * 9.0 + warp * 4.0 - t * 2.0);
  float idx = floor((stripes * 0.5 + 0.5) * 4.0) / 4.0;
  vec3 col = palette(0.21 + idx * 0.79);
  vec2 cell = gl_FragCoord.xy / 14.0;
  vec2 gv = fract(cell) - 0.5;
  float shade = fbm(floor(cell) * 0.08 + t * 0.5);
  float dotR = 0.12 + shade * 0.36;
  col = mix(col, INK, 1.0 - smoothstep(dotR - 0.04, dotR, length(gv)));
  float ring = abs(d - 0.18 - 0.03 * sin(u_time * 2.0));
  col = mix(INK, col, smoothstep(0.008, 0.016, ring));
  col *= 0.92 + 0.08 * uv.y;
  gl_FragColor = vec4(col, 1.0);
}
`,
  /* Small spinning orb for the socials avatar. */
  orb: COMMON + `
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float a = atan(p.y, p.x), r = length(p);
  float swirl = fbm(vec2(a * 1.5 + u_time * 0.6, r * 5.0 - u_time * 0.8));
  vec3 col = palette(fract(floor(swirl * 5.0) / 5.0 + 0.2));
  col = mix(col, INK, smoothstep(0.47, 0.48, fract(r * 6.0 - u_time * 0.5)) * 0.9);
  gl_FragColor = vec4(col, 1.0);
}
`,
}

const DPR_CAP: Record<ShaderVariant, number> = { backdrop: 0.75, hero: 1.5, orb: 2 }

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

const SMALL_SCREEN = '(max-width: 760px)'

/**
 * `still` draws one frame and stops, as under reduced motion.
 * `stillOnSmallScreens` does the same whenever the viewport matches SMALL_SCREEN.
 */
export default function ShaderCanvas({ variant, className, still = false, stillOnSmallScreens = false }: {
  variant: ShaderVariant; className?: string; still?: boolean; stillOnSmallScreens?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) {
      canvas.dataset.fallback = 'true'
      return
    }

    delete canvas.dataset.fallback
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENTS[variant])
    const program = gl.createProgram()
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
      if (program) gl.deleteProgram(program)
      canvas.dataset.fallback = 'true'
      return
    }
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      canvas.dataset.fallback = 'true'
      return
    }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'a_pos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, 'u_res')
    const uTime = gl.getUniformLocation(program, 'u_time')
    const uMouse = gl.getUniformLocation(program, 'u_mouse')

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const screenQuery = stillOnSmallScreens ? window.matchMedia(SMALL_SCREEN) : null
    const isStill = () => still || motionQuery.matches || screenQuery?.matches === true
    const mouse = { x: 0.7, y: 0.6, tx: 0.7, ty: 0.6 }
    let frame: number | null = null
    let visible = typeof IntersectionObserver === 'undefined'
    let sizeDirty = true
    const start = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP[variant])
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }

    const draw = (now: number) => {
      if (sizeDirty) {
        resize()
        sizeDirty = false
      }
      mouse.x += (mouse.tx - mouse.x) * 0.08
      mouse.y += (mouse.ty - mouse.y) * 0.08
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, isStill() ? 12 : (now - start) / 1000)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const canDraw = () => visible && !document.hidden

    function schedule() {
      if (frame === null && canDraw()) frame = requestAnimationFrame(loop)
    }

    function loop(now: number) {
      frame = null
      if (!canDraw()) return
      draw(now)
      if (!isStill()) schedule()
    }

    const cancel = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    }

    const sync = () => {
      if (canDraw()) schedule()
      else cancel()
    }

    const onPointer = (e: PointerEvent) => {
      if (!canDraw() || isStill()) return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      mouse.tx = (e.clientX - rect.left) / rect.width
      mouse.ty = 1 - (e.clientY - rect.top) / rect.height
    }

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer?.observe(canvas)

    const onResize = () => {
      sizeDirty = true
      schedule()
    }
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize)
    resizeObserver?.observe(canvas)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', sync)
    motionQuery.addEventListener('change', sync)
    screenQuery?.addEventListener('change', sync)
    if (variant === 'hero') window.addEventListener('pointermove', onPointer, { passive: true })
    sync()

    return () => {
      cancel()
      observer?.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', sync)
      motionQuery.removeEventListener('change', sync)
      screenQuery?.removeEventListener('change', sync)
      if (variant === 'hero') window.removeEventListener('pointermove', onPointer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
    }
  }, [variant, still, stillOnSmallScreens])

  return <canvas ref={canvasRef} className={`shader shader-${variant} ${className ?? ''}`} aria-hidden="true" />
}

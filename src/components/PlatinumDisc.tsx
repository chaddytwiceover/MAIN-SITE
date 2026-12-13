'use client'

import { useEffect, useRef } from 'react'

const fragmentShader = `
  varying vec2 vUv;
  uniform vec2 light;
  uniform float time;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    float angle = a + dot(light, vec2(.38, .26)) + .10 * sin(time);
    float beam = pow(abs(cos(angle * 2.0 + .45)), 4.0);
    float grooves = sin(r * 960.0) * .014;
    vec3 pearl = mix(vec3(.86, .87, .89), vec3(.995, .995, 1.0), beam);
    pearl += .052 * cos(angle * 3.0 + r * 3.6 + vec3(.15, 1.65, 3.05));
    pearl += grooves + .022 * sin(6.0 * angle);
    float hub = smoothstep(.27, .285, r);
    pearl = mix(vec3(.91, .92, .94) + .06 * beam, pearl, hub);
    pearl -= .08 * exp(-190.0 * abs(r - .28));
    gl_FragColor = vec4(clamp(pearl, 0.0, 1.0), 1.0);
  }`

export default function PlatinumDisc() {
  const mount = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = mount.current
    if (!host) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let cancelled = false
    let dispose: (() => void) | undefined
    async function setup(element: HTMLDivElement) {
      if (motion.matches) return
      const THREE = await import('three')
      if (cancelled || motion.matches) return
      const renderer = new THREE.WebGLRenderer({ powerPreference: 'low-power' })
      const geometry = new THREE.PlaneGeometry(2, 2)
      const uniforms = { light: { value: new THREE.Vector2() }, time: { value: 0 } }
      const material = new THREE.ShaderMaterial({
        uniforms, fragmentShader,
        vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
      })
      const scene = new THREE.Scene()
      scene.add(new THREE.Mesh(geometry, material))
      const camera = new THREE.Camera()
      let frame = 0
      let visible = false
      let last = 0
      function draw(now: number) {
        if (now - last >= 40) {
          uniforms.time.value = now * .00035
          renderer.render(scene, camera)
          last = now
        }
        frame = requestAnimationFrame(draw)
      }
      function update() {
        cancelAnimationFrame(frame)
        renderer.domElement.hidden = motion.matches
        if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(draw)
      }
      const size = new ResizeObserver(() => {
        const width = Math.min(760, Math.ceil(element.offsetWidth * devicePixelRatio))
        renderer.setSize(width, width, false)
      })
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
      function point(event: PointerEvent) {
        uniforms.light.value.set(event.clientX / innerWidth - .5, event.clientY / innerHeight - .5)
      }
      element.appendChild(renderer.domElement)
      size.observe(element)
      observer.observe(element)
      window.addEventListener('pointermove', point, { passive: true })
      document.addEventListener('visibilitychange', update)
      motion.addEventListener('change', update)
      dispose = () => {
        size.disconnect()
        observer.disconnect()
        cancelAnimationFrame(frame)
        window.removeEventListener('pointermove', point)
        document.removeEventListener('visibilitychange', update)
        motion.removeEventListener('change', update)
        geometry.dispose()
        material.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    }
    // The printed CSS disc remains visible when the GPU or module is unavailable.
    void setup(host).catch(() => {})
    return () => { cancelled = true; dispose?.() }
  }, [])
  return <div className="disc-stage" aria-hidden="true"><div ref={mount} className="disc" /></div>
}

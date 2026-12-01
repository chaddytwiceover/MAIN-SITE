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
    float angle = a + dot(light, vec2(.36, .24)) + .12 * sin(time);
    float beam = pow(abs(cos(angle * 2.0 + .4)), 5.0);
    float grooves = sin(r * 1100.0) * .035;
    vec3 silver = mix(vec3(.14, .18, .25), vec3(.92, .96, 1.), beam);
    silver += .20 * cos(angle * 3.0 + r * 4.0 + vec3(.2, 1.5, 2.8));
    silver += grooves + .10 * sin(7.0 * angle);
    float hub = smoothstep(.27, .285, r);
    silver = mix(vec3(.48, .54, .63) + .24 * beam, silver, hub);
    silver += .35 * exp(-180.0 * abs(r - .28));
    gl_FragColor = vec4(silver, 1.0);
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

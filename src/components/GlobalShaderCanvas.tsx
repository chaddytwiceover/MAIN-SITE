'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import * as THREE from 'three'

// Fullscreen Liquid Chrome / Mercury Silk Background Shaders
const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uRouteIntensity;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);

  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p = rot * p * 2.02;
    amplitude *= 0.5;
  }

  return value;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  vec2 pointer = (uPointer - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);

  // Domain-warped liquid metal flow (subtle, slow, architectural)
  vec2 q = vec2(
    fbm(uv * 1.45 + vec2(uTime * 0.035, -uTime * 0.02)),
    fbm(uv * 1.45 + vec2(5.2, 1.3) + vec2(-uTime * 0.025, uTime * 0.03))
  );

  vec2 r = vec2(
    fbm(uv * 1.8 + 2.4 * q + vec2(1.7, 9.2) + uTime * 0.02),
    fbm(uv * 1.8 + 2.4 * q + vec2(8.3, 2.8) - uTime * 0.018)
  );

  float liquid = fbm(uv * 1.6 + 2.2 * r);

  // Anisotropic metallic sheen bands (shiny suit satin/chrome fold effect)
  float fold = sin((uv.x * 2.6 - uv.y * 1.4) + liquid * 5.2 + uTime * 0.14);
  float specular = pow(smoothstep(0.35, 1.0, abs(fold)), 6.0);
  float satinSheen = smoothstep(0.15, 0.85, liquid) * 0.055;

  // Interactive studio spotlight reflection following pointer
  float pointerDist = length(uv - pointer);
  float studioLight = exp(-pointerDist * 2.4) * (0.065 + specular * 0.14);

  // Sleek obsidian & liquid platinum palette
  vec3 obsidian = vec3(0.027, 0.027, 0.035);      // #070709 base
  vec3 brushedSilver = vec3(0.76, 0.80, 0.86);    // Brushed metallic highlight
  vec3 platinumWhite = vec3(0.96, 0.98, 1.0);     // Crisp studio specular
  vec3 iceChrome = vec3(0.68, 0.86, 0.96);        // Whisper of cool chrome dispersion

  vec3 color = obsidian;
  color += brushedSilver * satinSheen * uRouteIntensity;
  color += mix(brushedSilver, iceChrome, r.x) * specular * 0.065 * uRouteIntensity;
  color += mix(platinumWhite, iceChrome, 0.25) * studioLight * uRouteIntensity;

  // Subtle top-down studio vignette
  float vignette = 1.0 - smoothstep(0.35, 1.35, length(uv * vec2(0.85, 1.0)));
  color *= mix(0.72, 1.08, vignette);

  gl_FragColor = vec4(color, 1.0);
}
`

// Minimalist Platinum Dust Particle Shaders
const particleVertexShader = `
uniform float uTime;
uniform vec2 uPointer;
attribute float aSeed;
attribute float aSize;
varying float vSeed;
varying float vAlpha;

void main() {
  vSeed = aSeed;
  vec3 pos = position;

  // Slow weightless drift
  pos.z += sin(uTime * 0.35 + aSeed * 12.0) * 0.14;
  pos.x += (uPointer.x - 0.5) * 0.16 * (0.4 + aSeed * 0.6);
  pos.y += (uPointer.y - 0.5) * 0.16 * (0.4 + aSeed * 0.6);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = (aSize + aSeed * 2.2) * (1.0 / -mvPosition.z);
  vAlpha = 0.18 + 0.24 * sin(uTime * 0.9 + aSeed * 20.0);
  gl_Position = projectionMatrix * mvPosition;
}
`

const particleFragmentShader = `
precision highp float;
varying float vSeed;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float dist = length(uv);
  if (dist > 0.5) discard;

  float mask = smoothstep(0.5, 0.0, dist);
  mask = pow(mask, 1.6);

  // Pure platinum white to cool silver tint
  vec3 color = mix(vec3(0.78, 0.83, 0.90), vec3(1.0, 1.0, 1.0), vSeed);
  gl_FragColor = vec4(color, mask * vAlpha);
}
`

export default function GlobalShaderCanvas() {
  const mountRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const isGamePage = pathname.startsWith('/lab/') && pathname !== '/lab/'
  const hideCanvas = isGamePage
  const intensityTargetRef = useRef<number>(1.0)
  const uniformsRef = useRef<{
    uTime: { value: number }
    uResolution: { value: THREE.Vector2 }
    uPointer: { value: THREE.Vector2 }
    uRouteIntensity: { value: number }
  } | null>(null)

  useEffect(() => {
    intensityTargetRef.current = pathname === '/' ? 1.0 : 0.72
  }, [pathname])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount || hideCanvas) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x070709, 1)
    renderer.domElement.className = 'fixed inset-0 h-full w-full pointer-events-none'
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 20)
    camera.position.z = 2.6

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uRouteIntensity: { value: intensityTargetRef.current },
    }
    uniformsRef.current = uniforms

    // Background GLSL Liquid Chrome Plane
    const backgroundGeo = new THREE.PlaneGeometry(2, 2)
    const backgroundMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthWrite: false,
      depthTest: false,
    })
    const background = new THREE.Mesh(backgroundGeo, backgroundMat)
    background.frustumCulled = false
    scene.add(background)

    // Minimalist 3D Platinum Dust Field
    const particleCount = 160
    const positions = new Float32Array(particleCount * 3)
    const seeds = new Float32Array(particleCount)
    const sizes = new Float32Array(particleCount)

    for (let i = 0; i < particleCount; i++) {
      const radius = 0.4 + Math.random() * 2.4
      const angle = Math.random() * Math.PI * 2
      positions[i * 3] = Math.cos(angle) * radius * 1.4
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.9
      positions[i * 3 + 2] = -0.4 - Math.random() * 2.6
      seeds[i] = Math.random()
      sizes[i] = 1.8 + Math.random() * 2.2
    }

    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    particleGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    const clock = new THREE.Clock()
    let animationFrame = 0
    let isTabVisible = !document.hidden

    const resize = () => {
      const width = window.innerWidth || 1
      const height = window.innerHeight || 1
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      uniforms.uResolution.value.set(
        width * renderer.getPixelRatio(),
        height * renderer.getPixelRatio()
      )
    }

    let targetPointerX = 0.5
    let targetPointerY = 0.5
    let currentPointerX = 0.5
    let currentPointerY = 0.5

    const onPointerMove = (event: PointerEvent) => {
      const width = window.innerWidth || 1
      const height = window.innerHeight || 1
      targetPointerX = THREE.MathUtils.clamp(event.clientX / width, 0, 1)
      targetPointerY = THREE.MathUtils.clamp(1 - event.clientY / height, 0, 1)
    }

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden
      if (isTabVisible) {
        clock.start()
      } else {
        clock.stop()
      }
    }

    const render = () => {
      if (isTabVisible) {
        const elapsed = clock.getElapsedTime()
        uniforms.uTime.value = prefersReducedMotion ? elapsed * 0.04 : elapsed

        currentPointerX += (targetPointerX - currentPointerX) * 0.045
        currentPointerY += (targetPointerY - currentPointerY) * 0.045
        uniforms.uPointer.value.set(currentPointerX, currentPointerY)

        uniforms.uRouteIntensity.value +=
          (intensityTargetRef.current - uniforms.uRouteIntensity.value) * 0.05

        if (!prefersReducedMotion) {
          particles.rotation.z = uniforms.uTime.value * 0.012
          particles.rotation.x = Math.sin(uniforms.uTime.value * 0.1) * 0.04
        }

        renderer.render(scene, camera)
      }
      animationFrame = window.requestAnimationFrame(render)
    }

    resize()
    render()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibilityChange)

      backgroundGeo.dispose()
      backgroundMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      renderer.dispose()
      if (renderer.domElement && mount.contains(renderer.domElement)) {
        renderer.domElement.remove()
      }
    }
  }, [hideCanvas])

  return (
    <div
      ref={mountRef}
      className="site-shader-layer"
      aria-hidden="true"
    />
  )
}

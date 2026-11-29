'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const sculptureVertexShader = `
uniform float uTime;
uniform vec2 uPointer;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vViewDir;
varying float vDisplacement;

// Smooth organic liquid-mercury harmonic displacement
float liquidField(vec3 p, float t) {
  float w1 = sin(p.x * 2.4 + t * 0.85) * cos(p.y * 2.1 - t * 0.7);
  float w2 = sin(p.z * 2.8 - t * 0.65) * cos(p.x * 1.9 + t * 0.55);
  float w3 = sin((p.x + p.y + p.z) * 2.2 + t * 0.9) * 0.5;
  return (w1 + w2 + w3) * 0.075;
}

void main() {
  vec3 pos = position;
  vec3 norm = normalize(normal);

  float disp = liquidField(pos, uTime);
  // Subtle pointer pull
  vec3 pointerVec = normalize(vec3((uPointer.x - 0.5) * 2.0, (uPointer.y - 0.5) * 2.0, 1.0));
  float pointerInfluence = max(dot(norm, pointerVec), 0.0);
  disp += pow(pointerInfluence, 3.0) * 0.055;

  vec3 displacedPos = pos + norm * disp;

  // Finite-difference normal estimation for crisp metallic reflections
  float eps = 0.025;
  vec3 tangent = normalize(cross(norm, abs(norm.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 bitangent = normalize(cross(norm, tangent));

  vec3 pT = pos + tangent * eps;
  vec3 pB = pos + bitangent * eps;

  vec3 dT = (pT + normalize(pT) * liquidField(pT, uTime)) - displacedPos;
  vec3 dB = (pB + normalize(pB) * liquidField(pB, uTime)) - displacedPos;
  vec3 computedNormal = normalize(cross(dT, dB));

  // Ensure normal faces outward
  if (dot(computedNormal, norm) < 0.0) {
    computedNormal = -computedNormal;
  }

  vec4 worldPosition = modelMatrix * vec4(displacedPos, 1.0);
  vWorldPos = worldPosition.xyz;
  vNormal = normalize(mat3(modelMatrix) * computedNormal);
  vViewDir = normalize(cameraPosition - worldPosition.xyz);
  vDisplacement = disp;

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const sculptureFragmentShader = `
precision highp float;

uniform float uTime;
uniform vec2 uPointer;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vViewDir;
varying float vDisplacement;

// Procedural futuristic photography studio environment (shiny suit era chrome)
vec3 studioEnv(vec3 dir) {
  vec3 d = normalize(dir);

  // Base dark studio cyclorama
  vec3 base = mix(vec3(0.03, 0.035, 0.045), vec3(0.14, 0.16, 0.20), smoothstep(-0.6, 0.8, d.y));

  // Stark horizontal studio softbox light strips
  float strip1 = smoothstep(0.68, 0.88, d.y) * smoothstep(0.98, 0.85, d.y);
  float strip2 = smoothstep(-0.18, 0.02, d.y) * smoothstep(0.18, 0.02, d.y) * smoothstep(0.2, 0.85, d.x);
  float strip3 = smoothstep(-0.55, -0.35, d.y) * smoothstep(-0.22, -0.35, d.y) * smoothstep(-0.85, -0.1, d.x);

  // Moving key-light driven by pointer
  vec3 keyDir = normalize(vec3((uPointer.x - 0.5) * 2.2, (uPointer.y - 0.5) * 1.8 + 0.35, 0.9));
  float keySpec = pow(max(dot(d, keyDir), 0.0), 18.0);
  float rimLight = pow(max(dot(d, normalize(vec3(-0.7, 0.5, -0.5))), 0.0), 8.0);

  vec3 platinum = vec3(0.98, 0.99, 1.0);
  vec3 silver = vec3(0.75, 0.80, 0.88);
  vec3 coolChrome = vec3(0.72, 0.88, 0.98);

  vec3 col = base;
  col += platinum * strip1 * 1.45;
  col += silver * strip2 * 0.95;
  col += coolChrome * strip3 * 0.55;
  col += platinum * keySpec * 1.3;
  col += coolChrome * rimLight * 0.6;

  return col;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  vec3 R = reflect(-V, N);

  // Subtle chromatic dispersion on grazing angles (CD/foil micro-iridescence)
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
  vec3 envR = studioEnv(R + vec3(0.015, 0.0, 0.0) * fresnel);
  vec3 envG = studioEnv(R);
  vec3 envB = studioEnv(R - vec3(0.015, 0.01, 0.0) * fresnel);

  vec3 chrome = vec3(envR.r, envG.g, envB.b);

  // Crisp platinum rim highlight
  chrome += vec3(0.86, 0.92, 1.0) * fresnel * 0.65;

  // Contrast curve for liquid mercury depth
  chrome = pow(max(chrome, 0.0), vec3(1.12));

  gl_FragColor = vec4(chrome, 1.0);
}
`

export default function ChromeSculpture() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20)
    camera.position.z = 3.65

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    }

    const geometry = new THREE.IcosahedronGeometry(1.12, 48)
    const material = new THREE.ShaderMaterial({
      vertexShader: sculptureVertexShader,
      fragmentShader: sculptureFragmentShader,
      uniforms,
    })

    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const width = Math.max(rect.width, 1)
      const height = Math.max(rect.height, 1)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    let targetX = 0.5
    let targetY = 0.5
    let currentX = 0.5
    let currentY = 0.5

    const onPointerMove = (e: PointerEvent) => {
      targetX = THREE.MathUtils.clamp(e.clientX / (window.innerWidth || 1), 0, 1)
      targetY = THREE.MathUtils.clamp(1 - e.clientY / (window.innerHeight || 1), 0, 1)
    }

    const clock = new THREE.Clock()
    let rafId = 0
    let isVisible = !document.hidden

    const onVisibilityChange = () => {
      isVisible = !document.hidden
      if (isVisible) clock.start()
      else clock.stop()
    }

    const animate = () => {
      if (isVisible) {
        const elapsed = clock.getElapsedTime()
        uniforms.uTime.value = prefersReducedMotion ? elapsed * 0.08 : elapsed

        currentX += (targetX - currentX) * 0.06
        currentY += (targetY - currentY) * 0.06
        uniforms.uPointer.value.set(currentX, currentY)

        if (!prefersReducedMotion) {
          mesh.rotation.y = elapsed * 0.18 + (currentX - 0.5) * 0.6
          mesh.rotation.x = Math.sin(elapsed * 0.25) * 0.15 + (0.5 - currentY) * 0.45
        }

        renderer.render(scene, camera)
      }
      rafId = window.requestAnimationFrame(animate)
    }

    resize()
    animate()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      if (renderer.domElement && container.contains(renderer.domElement)) {
        renderer.domElement.remove()
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="chrome-sculpture"
      aria-hidden="true"
    />
  )
}

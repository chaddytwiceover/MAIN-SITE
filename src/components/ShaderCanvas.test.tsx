import { act, render } from '@testing-library/react'
import ShaderCanvas from './ShaderCanvas'

test('draws only while visible and stops scheduling frames for reduced motion', () => {
  const drawArrays = jest.fn()
  const gl = {
    createShader: () => ({}), getShaderParameter: () => true,
    createProgram: () => ({}), getProgramParameter: () => true,
    createBuffer: () => ({}), getAttribLocation: () => 0,
    getUniformLocation: () => null, drawArrays,
    ...Object.fromEntries([
      'shaderSource', 'compileShader', 'attachShader', 'linkProgram', 'useProgram',
      'bindBuffer', 'bufferData', 'enableVertexAttribArray', 'vertexAttribPointer',
      'viewport', 'uniform2f', 'uniform1f', 'deleteProgram', 'deleteShader', 'deleteBuffer',
    ].map(name => [name, jest.fn()])),
  } as unknown as WebGLRenderingContext
  const context = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => gl)
  const pending = new Map<number, FrameRequestCallback>()
  let id = 0
  const request = jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    pending.set(++id, callback)
    return id
  })
  const cancel = jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(frame => { pending.delete(frame) })
  const motion = Object.assign(new EventTarget(), { matches: false })
  const originalMatchMedia = window.matchMedia
  const originalObserver = window.IntersectionObserver
  window.matchMedia = () => motion as unknown as MediaQueryList
  let report: (visible: boolean) => void = () => {}
  window.IntersectionObserver = class {
    constructor(callback: IntersectionObserverCallback) {
      report = visible => callback([{ isIntersecting: visible } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
    }
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
  const step = () => {
    const frames = [...pending.values()]
    pending.clear()
    frames.forEach(callback => callback(performance.now()))
  }
  const page = render(<ShaderCanvas variant="hero" />)
  try {
    expect(pending.size).toBe(0)
    act(() => { report(true); report(true) })
    expect(pending.size).toBe(1)
    act(step)
    expect(drawArrays).toHaveBeenCalledTimes(1)
    expect(pending.size).toBe(1)
    act(() => report(false))
    expect(pending.size).toBe(0)
    act(() => {
      motion.matches = true
      motion.dispatchEvent(new Event('change'))
      report(true)
    })
    act(step)
    expect(drawArrays).toHaveBeenCalledTimes(2)
    expect(pending.size).toBe(0)
    act(() => window.dispatchEvent(new Event('resize')))
    act(step)
    expect(drawArrays).toHaveBeenCalledTimes(3)
    expect(pending.size).toBe(0)
  } finally {
    page.unmount()
    window.matchMedia = originalMatchMedia
    window.IntersectionObserver = originalObserver
    context.mockRestore()
    request.mockRestore()
    cancel.mockRestore()
  }
})

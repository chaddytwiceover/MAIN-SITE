'use client'

import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react'

/**
 * A section whose children play their CSS `land` entrance as they scroll into view.
 * Children already on screen keep the entrance they get on page load. Without JavaScript or
 * IntersectionObserver nothing is held back, so the content is always visible.
 */
export default function LandOnScroll(props: ComponentPropsWithoutRef<'section'>) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return

    const waiting = Array.from(ref.current.children)
      .filter((child): child is HTMLElement => child instanceof HTMLElement)
      .filter(child => child.getBoundingClientRect().top >= window.innerHeight)

    const observer = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(({ target }, i) => {
        const child = target as HTMLElement
        // Cards that arrive together, such as a desktop row, keep the 50ms stagger.
        child.style.setProperty('--i', String(i))
        child.removeAttribute('data-land')
        observer.unobserve(child)
      })
    }, { threshold: 0.15 })

    waiting.forEach(child => {
      child.dataset.land = 'waiting'
      observer.observe(child)
    })

    return () => {
      observer.disconnect()
      waiting.forEach(child => child.removeAttribute('data-land'))
    }
  }, [])

  return <section ref={ref} {...props} />
}

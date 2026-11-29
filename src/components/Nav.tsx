'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import GlobalShaderCanvas from './GlobalShaderCanvas'

const links = [
  { href: '/', label: 'Home' },
  { href: '/lab/', label: 'Lab' },
  { href: '/socials/', label: 'Socials' },
]

export default function Nav() {
  const pathname = usePathname()
  return (
    <>
      <GlobalShaderCanvas />
      <header className="site-header sheet">
        <Link className="signature" href="/">
          <span className="signature-mark" aria-hidden="true" />
          <span>chaddytwiceover</span>
        </Link>
        <nav aria-label="Primary navigation">
          {links.map(({ href, label }) => {
            const current = pathname === href || pathname + '/' === href
            const section = href !== '/' && pathname.startsWith(href)
            return (
              <Link key={href} href={href} aria-current={current ? 'page' : section ? 'location' : undefined}>
                {label}
              </Link>
            )
          })}
          <div className="micro-equalizer" title="Stereo Audio Engine" aria-hidden="true">
            <span className="micro-bar" />
            <span className="micro-bar" />
            <span className="micro-bar" />
            <span className="micro-bar" />
          </div>
        </nav>
      </header>
    </>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { id: 'nav-home', href: '/', label: 'Home' },
  { id: 'nav-lab', href: '/lab/', label: 'Lab' },
  { id: 'nav-notes', href: '/whatever/', label: 'Notes' },
  { id: 'nav-links', href: '/socials/', label: 'Links' },
]

export default function Nav() {
  const pathname = usePathname()
  return (
    <header className="dock-wrap">
      <div className="spatial-dock">
        <Link id="nav-brand" className="dock-brand" href="/" aria-label="twice over — Home">
          <span className="dock-orb" aria-hidden="true" />
          <span className="dock-brand-text">twice over</span>
        </Link>
        <span className="dock-divider" aria-hidden="true" />
        <nav className="dock-nav" aria-label="Primary navigation">
          {links.map(({ id, href, label }) => {
            const current = pathname === href || pathname + '/' === href
            const section = href !== '/' && pathname.startsWith(href)
            return (
              <Link
                id={id}
                key={href}
                href={href}
                aria-current={current ? 'page' : section ? 'location' : undefined}
              >
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { id: 'nav-home', href: '/', label: 'Home' },
  { id: 'nav-lab', href: '/lab/', label: 'Lab' },
  { id: 'nav-links', href: '/socials/', label: 'Links' },
]

export default function Nav() {
  const pathname = usePathname()
  return (
    <header className="site-header sheet">
      <Link id="nav-brand" className="signature" href="/">
        <span className="signature-mark" aria-hidden="true" />
        <span>chaddytwiceover</span>
      </Link>
      <nav aria-label="Primary navigation">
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
    </header>
  )
}

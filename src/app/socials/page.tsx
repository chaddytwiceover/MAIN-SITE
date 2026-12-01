import type { Metadata } from 'next'
import { SOCIAL_LINKS, SocialIcon } from '@/components/SocialIcons'

export const metadata: Metadata = {
  title: 'Socials',
  description: 'Find chaddytwiceover around the internet.',
}

export default function SocialsPage() {
  return (
    <div className="socials">
      <header>
        <span className="disc" aria-hidden="true" />
        <h1>Twice Over</h1>
        <p className="handle">@chaddytwiceover</p>
      </header>
      <ul className="profiles">
        {SOCIAL_LINKS.map(({ id, label, action, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              <SocialIcon platform={id} />
              <span className="platform">{label}<small>{action}</small></span>
              <span className="social-arrow" aria-hidden="true">&nearr;</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

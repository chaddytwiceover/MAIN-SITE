import type { Metadata } from 'next'
import { SOCIAL_LINKS, SocialIcon } from '@/components/SocialIcons'

export const metadata: Metadata = {
  title: 'Socials',
  description: 'Find chaddytwiceover around the internet.',
}

export default function SocialsPage() {
  return (
    <div className="sheet socials">
      <header className="page-heading">
        <h1>Socials</h1>
        <p>Find my videos, posts, and code.</p>
      </header>
      <ul className="profiles">
        {SOCIAL_LINKS.map(({ id, label, action, handle, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              <span className="profile-lead">
                <span className="social-icon-wrap social-icon-lg">
                  <SocialIcon platform={id} />
                </span>
                <span className="platform">{label}<small>{action}</small></span>
              </span>
              <span className="profile-right">
                <span className="handle">{handle}</span>
                <span className="social-arrow" aria-hidden="true">&nearr;</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

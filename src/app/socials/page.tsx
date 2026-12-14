import type { Metadata } from 'next'
import { SOCIAL_LINKS, SocialIcon } from '@/components/SocialIcons'

export const metadata: Metadata = {
  title: 'Links',
  description: 'Find chaddytwiceover around the internet.',
}

export default function SocialsPage() {
  return (
    <section className="socials" aria-labelledby="links-heading">
      <header>
        <span className="orbital-emblem" aria-hidden="true" />
        <h1 id="links-heading">twice over</h1>
        <p className="handle">@chaddytwiceover</p>
      </header>
      <ul className="profiles">
        {SOCIAL_LINKS.map(({ id, label, href }) => (
          <li key={href}>
            <a id={`social-link-${id}`} href={href} target="_blank" rel="noopener noreferrer">
              <span className="social-badge" aria-hidden="true">
                <SocialIcon platform={id} />
              </span>
              <span className="platform">{label}</span>
              <span className="social-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

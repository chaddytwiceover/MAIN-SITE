import type { Metadata } from 'next'
import { SOCIAL_LINKS, SocialIcon } from '@/components/SocialIcons'
import ShaderCanvas from '@/components/ShaderCanvas'
import { PartyHat } from '@/components/NewYear'

export const metadata: Metadata = {
  title: 'Socials',
  description: 'Find chaddytwiceover around the internet.',
}

export default function SocialsPage() {
  return (
    <div className="socials">
      <header className="card socials-card">
        <div className="avatar-wrap">
          <span className="avatar"><ShaderCanvas variant="orb" /></span>
          <PartyHat />
        </div>
        <h1>Twice Over</h1>
        <p className="handle">@chaddytwiceover</p>
      </header>
      <ul className="pills">
        {SOCIAL_LINKS.map(({ id, label, href }) => (
          <li key={href}>
            <a className={`pill pill-${id}`} href={href} target="_blank" rel="noopener noreferrer">
              <SocialIcon platform={id} />
              <span className="pill-label">{label}</span>
              <span className="pill-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

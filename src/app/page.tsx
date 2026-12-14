import Link from 'next/link'
import { labProjects } from '@/lib/lab-projects'
import { posts } from '@/lib/posts'

export default function HomePage() {
  const activeLabs = labProjects.filter(project => !project.hidden).length
  const latestDate = posts[0]?.date ?? '2026'

  return (
    <section className="portal-shell">
      <div className="portal-hero">
        <span className="orbital-emblem" aria-hidden="true" />
        <p className="portal-eyebrow">chaddytwiceover</p>
        <h1 className="portal-title">twice over</h1>
        <p className="portal-tagline">see the world in my eyes / web development</p>
        <p className="portal-lead">Interactive browser games and micro-experiments.</p>
      </div>

      <nav className="portal-deck" aria-label="Portal destinations">
        <Link id="portal-lab" className="portal-module" href="/lab/">
          <span className="portal-index portal-index-ice">01</span>
          <span className="portal-module-body">
            <span className="portal-module-title">Interactive Lab</span>
            <span className="portal-module-meta">
              {String(activeLabs).padStart(2, '0')} playable experiments
            </span>
          </span>
          <span className="portal-module-arrow" aria-hidden="true">→</span>
        </Link>

        <Link id="portal-links" className="portal-module" href="/socials/">
          <span className="portal-index portal-index-lilac">02</span>
          <span className="portal-module-body">
            <span className="portal-module-title">Links &amp; Profiles</span>
            <span className="portal-module-meta">@chaddytwiceover</span>
          </span>
          <span className="portal-module-arrow" aria-hidden="true">→</span>
        </Link>

        <Link id="portal-notes" className="portal-module" href="/whatever/">
          <span className="portal-index portal-index-sage">03</span>
          <span className="portal-module-body">
            <span className="portal-module-title">Build Notes</span>
            <span className="portal-module-meta">latest // {latestDate}</span>
          </span>
          <span className="portal-module-arrow" aria-hidden="true">→</span>
        </Link>
      </nav>
    </section>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { labProjects } from '@/lib/lab-projects'
import SatelliteClock from '@/components/SatelliteClock'
import ChromeSculpture from '@/components/ChromeSculpture'

export const metadata: Metadata = {
  title: { absolute: 'twice over — chaddytwiceover' },
  description: 'Personal lab site. Sleek retro-futuristic web experiments and games by chaddytwiceover.',
}

const socials = [
  { label: 'TikTok', handle: '@chaddytwiceover', href: 'https://www.tiktok.com/@chaddytwiceover' },
  { label: 'Instagram', handle: '@chaddytwiceover', href: 'https://www.instagram.com/chaddytwiceover/' },
  { label: 'Twitter / X', handle: '@chaddytwiceover', href: 'https://x.com/chaddytwiceover' },
  { label: 'GitHub', handle: 'chaddytwiceover', href: 'https://github.com/chaddytwiceover' },
]

const projectFormats: Record<string, string> = {
  flowerquest: '01 • ARCADE',
  'south-florida-fighter': '02 • FIGHTER',
  'simon-says': '03 • AUDIO SYNTH',
  'tic-tac-toe': '04 • NEURAL GRID',
}

export default function HomePage() {
  const visibleProjects = labProjects.filter((p) => !p.hidden)

  return (
    <div className="sheet home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-meta">
            <span className="meta-pill">Y2K / SPEC 01</span>
            <span>webgl stereo</span>
            <span aria-hidden="true">&bull;</span>
            <SatelliteClock />
          </div>

          <h1 className="chrome-masthead">twice over</h1>

          <p className="home-tagline">
            <span className="tagline-lead">see the world in my eyes / web development.</span>
            <br />
            personal lab built with next.js, three.js shaders, and vibes. inspired by the high-fashion liquid platinum restraint of the early 2000s shiny suit era.
          </p>

          <div className="hero-actions">
            <Link href="/lab/" className="btn-platinum">
              <span>Explore Lab</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <a href="#socials" className="btn-wire">
              <span>Connect</span>
            </a>
          </div>
        </div>

        <div className="hero-stage">
          <ChromeSculpture />
        </div>
      </section>

      {/* Lab Experiments Section */}
      <section id="lab" aria-label="Lab Experiments">
        <div className="section-head">
          <div className="section-title">
            <span className="section-num">01 /</span>
            <span>Lab Experiments</span>
          </div>
          <span className="section-aside">{visibleProjects.length} Projects Available</span>
        </div>

        <div className="lab-grid">
          {visibleProjects.map((project) => {
            const format = projectFormats[project.slug] ?? 'EXPERIMENT'
            return (
              <Link
                key={project.slug}
                href={`/lab/${project.slug}/`}
                className="lab-card"
              >
                <div className="lab-top">
                  <span className="lab-index">{format}</span>
                  <span className="lab-arrow" aria-hidden="true">&nearr;</span>
                </div>
                <div>
                  <h2 className="lab-title">{project.title}</h2>
                  <p className="lab-desc">{project.description}</p>
                </div>
                <div className="lab-tags">
                  {project.tags.map((tag) => (
                    <span key={tag} className="lab-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Memo Section */}
      <section id="memo" className="memo-section" aria-label="Personal Note">
        <div className="memo-label">
          <span>02 / Note</span>
          <br />
          <span style={{ fontSize: '0.7rem', color: '#585b66' }}>2026-07-24</span>
        </div>
        <div>
          <blockquote className="memo-quote">
            &ldquo;finally got around to building a proper home on the internet. no templates, no website builders &mdash; just next.js, some css, and vibes.&rdquo;
          </blockquote>
          <p className="memo-footer">&mdash; chaddytwiceover</p>
        </div>
      </section>

      {/* Social Frequencies Section */}
      <section id="socials" aria-label="Social Frequencies">
        <div className="section-head">
          <div className="section-title">
            <span className="section-num">03 /</span>
            <span>Social Frequencies</span>
          </div>
          <span className="section-aside">Everywhere Else</span>
        </div>

        <div className="socials-grid">
          {socials.map(({ label, handle, href }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill"
            >
              <div className="social-info">
                <span className="social-title">{label}</span>
                <span className="social-handle">{handle}</span>
              </div>
              <span className="social-arrow" aria-hidden="true">&nearr;</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

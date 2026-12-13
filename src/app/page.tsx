import Link from 'next/link'
import PlatinumDisc from '@/components/PlatinumDisc'

export default function HomePage() {
  return (
    <section className="sheet sleeve">
      <div className="cover">
        <div className="cover-copy">
          <p className="byline">by chaddytwiceover</p>
          <h1 className="masthead">twice<br />over<span>.</span></h1>
          <p className="intro">Creating stuff for fun. Games and interactive experiments you can play in your browser.</p>
          <Link id="cta-browse-games" className="press" href="/lab/">
            Browse the games <span aria-hidden="true">→</span>
          </Link>
        </div>
        <PlatinumDisc />
      </div>
      <div className="sleeve-links">
        <Link id="sleeve-build-notes" href="/whatever/">
          Read the build notes <span aria-hidden="true">↗</span>
        </Link>
        <Link id="sleeve-all-links" href="/socials/">
          Explore all links <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  )
}

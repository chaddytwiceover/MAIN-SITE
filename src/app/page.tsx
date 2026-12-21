import Link from 'next/link'
import ShaderCanvas from '@/components/ShaderCanvas'

export default function HomePage() {
  return (
    <section className="sheet home">
      <div className="hero card">
        <div className="hero-copy">
          <p className="tag">by chaddytwiceover</p>
          <h1 className="masthead">
            <span className="slam">Twice</span><br />
            <span className="slam slam-second">Over</span><span className="masthead-dot">.</span>
          </h1>
          <p className="intro">Creating stuff for fun. Games and interactive experiments you can play in your browser.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/lab/">Browse the games <span aria-hidden="true">→</span></Link>
            <Link className="btn" href="/socials/">Find me <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <div className="hero-window">
          <div className="window-bar" aria-hidden="true"><i /><i /><i /><span>shader.frag</span></div>
          <ShaderCanvas variant="hero" />
        </div>
      </div>
      <div className="home-tiles">
        <Link className="tile tile-lilac" href="/lab/"><span className="tile-num">01</span>Lab<span aria-hidden="true">→</span></Link>
        <Link className="tile tile-blush" href="/whatever/"><span className="tile-num">02</span>Build notes<span aria-hidden="true">→</span></Link>
        <Link className="tile tile-periwinkle" href="/socials/"><span className="tile-num">03</span>Socials<span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}

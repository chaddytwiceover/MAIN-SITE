import { YearTiles } from '@/components/NewYear'
import NewYearCountdown from '@/components/NewYearCountdown'

export default function HomePage() {
  return (
    <section className="sheet home">
      <div className="new-year-hero">
        <YearTiles />
        <div className="hero card">
          <div className="hero-tags">
            <h1 className="tag">chaddytwiceover</h1>
            <NewYearCountdown />
          </div>
          <p className="intro">
            Creating stuff for fun. Games and interactive experiments you can play in your browser.
          </p>
        </div>
      </div>
    </section>
  )
}

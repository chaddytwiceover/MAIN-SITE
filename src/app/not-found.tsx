import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="spatial-page spatial-page-narrow empty-state">
      <header className="spatial-header">
        <p className="spatial-kicker">404 // signal lost</p>
        <h1>page not found</h1>
        <p>This address may have moved. Return to the portal or open the Interactive Lab.</p>
      </header>
      <Link id="not-found-lab-link" className="press" href="/lab/">
        <span>Open Interactive Lab</span>
        <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}

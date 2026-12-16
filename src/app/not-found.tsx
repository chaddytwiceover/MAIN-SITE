import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="sheet page-heading">
      <h1>Page not found</h1>
      <p>This address may have moved. The games are in the Lab.</p>
      <Link className="btn btn-primary" href="/lab/">Browse the games →</Link>
    </section>
  )
}

import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer sheet">
      <span>© 2026 chaddytwiceover • twice over</span>
      <div className="footer-links">
        <Link id="footer-notes" href="/whatever/">Build notes</Link>
        <Link id="footer-links" href="/socials/">Links</Link>
      </div>
    </footer>
  )
}

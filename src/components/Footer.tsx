import Link from 'next/link'
export default function Footer() {
  return (
    <footer className="site-footer sheet">
      <span>© 2026 chaddytwiceover • twice over</span>
      <Link href="/guestbook/">Leave a guestbook note</Link>
    </footer>
  )
}

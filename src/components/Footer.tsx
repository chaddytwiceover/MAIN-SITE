'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const currentYear = () => new Date().getFullYear()
// The pages are prerendered, so hydrate with a fixed year and then switch to the visitor's.
const prerenderedYear = () => 2026

export default function Footer() {
  const year = useSyncExternalStore(subscribe, currentYear, prerenderedYear)

  return (
    <footer className="site-footer sheet">
      <span>© {year} chaddytwiceover</span>
      <span>twice over • made for fun</span>
    </footer>
  )
}

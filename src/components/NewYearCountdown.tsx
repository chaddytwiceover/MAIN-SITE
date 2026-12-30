'use client'

import { useEffect, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

function countdown(now: Date) {
  // Midnight where the visitor is.
  const seconds = Math.ceil((new Date(2027, 0, 1).getTime() - now.getTime()) / 1000)
  if (seconds <= 0) return null
  const days = Math.floor(seconds / 86400)
  const clock = [seconds / 3600 % 24, seconds / 60 % 60, seconds % 60].map(n => pad(Math.floor(n))).join(':')
  return `${days ? `${days}d ` : ''}${clock} to 2027`
}

/** Counts down to local midnight on January 1, 2027, then stays on the greeting. */
export default function NewYearCountdown() {
  // The page is prerendered, so it starts on the greeting until the visitor's clock is known.
  const [remaining, setRemaining] = useState<string | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined
    const update = () => {
      const next = countdown(new Date())
      setRemaining(next)
      if (next === null) clearInterval(timer)
    }
    timer = setInterval(update, 1000)
    update()
    return () => clearInterval(timer)
  }, [])

  return <p className="tag new-year-tag">{remaining ?? 'Happy New Year!'}</p>
}

'use client'

import { useEffect, useState } from 'react'

export default function SatelliteClock() {
  const [timeStr, setTimeStr] = useState<string>('00:00:00 local')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTimeStr(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' local'
      )
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  return <span suppressHydrationWarning>{timeStr}</span>
}

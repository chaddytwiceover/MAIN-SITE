'use client'

import { useEffect, useRef, useState } from 'react'

export default function GamePlayer({ title, url }: { title: string; url: string }) {
  const playerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!expanded) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setExpanded(false)
        fullscreenButtonRef.current?.focus()
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) {
        setExpanded(false)
        fullscreenButtonRef.current?.focus()
      }
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded])

  const focusGame = () => {
    iframeRef.current?.focus()
    iframeRef.current?.contentWindow?.focus()
  }

  const toggleFullscreen = async () => {
    if (expanded) {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
      } finally {
        setExpanded(false)
        fullscreenButtonRef.current?.focus()
      }
      return
    }
    setExpanded(true)
    try {
      await playerRef.current?.requestFullscreen?.()
    } catch {
      // The viewport-sized player remains available when native fullscreen is unavailable.
    }
    focusGame()
  }

  return (
    <div ref={playerRef} className={`lab-game-player ${expanded ? 'lab-game-player-expanded' : ''}`}>
      <div className="player-bar">
        <button type="button" onClick={focusGame}>
          Focus game
        </button>
        <button ref={fullscreenButtonRef} type="button" onClick={toggleFullscreen} aria-pressed={expanded}>
          {expanded ? 'Exit full screen' : 'Play full screen'}
        </button>
      </div>
      <iframe
        ref={iframeRef}
        title={title}
        src={url}
        className="player-screen"
        allow="autoplay; fullscreen; gamepad; clipboard-write"
        allowFullScreen
        loading="eager"
        sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
      />
    </div>
  )
}

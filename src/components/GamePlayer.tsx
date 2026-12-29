'use client'

import Link from 'next/link'
import { useEffect, useRef, useSyncExternalStore } from 'react'

const onFullscreenChange = (tell: () => void) => {
  document.addEventListener('fullscreenchange', tell)
  return () => document.removeEventListener('fullscreenchange', tell)
}
const isFullscreen = () => Boolean(document.fullscreenElement)
const canFullscreen = () => Boolean(document.fullscreenEnabled) // false on iPhone, where only video can go full screen
const onServer = () => false

/** Phones held sideways show only the icon, so the bar can stand beside the game instead of above it. */
function BarLabel({ icon, children }: { icon: string; children: string }) {
  return (
    <>
      <svg className="bar-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
      <span className="bar-label">{children}</span>
    </>
  )
}

/** Fills the browser window, so a whole game screen is visible. */
export default function GamePlayer({ title, url }: { title: string; url: string }) {
  const playerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const fullscreen = useSyncExternalStore(onFullscreenChange, isFullscreen, onServer)
  const fullscreenAvailable = useSyncExternalStore(onFullscreenChange, canFullscreen, onServer)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await playerRef.current?.requestFullscreen()
    } catch {
      // The game still fills the browser window when full screen is refused.
    }
    iframeRef.current?.focus()
    iframeRef.current?.contentWindow?.focus()
  }

  return (
    <div ref={playerRef} className="lab-game-player">
      <div className="player-bar">
        {!fullscreen && <Link href="/lab/"><BarLabel icon="M20 12H4m7-7-7 7 7 7">Back to Lab</BarLabel></Link>}
        {/* A frame that fails to load can't be detected from here, so the direct link is always offered. */}
        <a href={url} target="_blank" rel="noopener noreferrer">
          <BarLabel icon="M14 4h6v6m0-6-9 9M10 6H4v14h14v-6">Open in new tab</BarLabel>
        </a>
        {fullscreenAvailable && (
          <button type="button" onClick={toggleFullscreen}>
            <BarLabel icon={fullscreen ? 'M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5' : 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5'}>
              {fullscreen ? 'Exit full screen' : 'Full screen'}
            </BarLabel>
          </button>
        )}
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

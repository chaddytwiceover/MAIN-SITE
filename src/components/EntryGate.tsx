'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'twiceover:entered'
const RING_RADIUS = 56
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const listeners = new Set<() => void>()
let memoryEntered = false

function readEntered(): boolean {
  if (memoryEntered) return true
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function markEntered(): void {
  memoryEntered = true
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Fall back to in-memory state when sessionStorage is restricted.
    }
    document.documentElement.dataset.entered = 'true'
  }
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function resetEntryGateForTests(): void {
  memoryEntered = false
  listeners.clear()
}

export default function EntryGate() {
  const entered = useSyncExternalStore(subscribe, readEntered, () => false)
  const [progress, setProgress] = useState(0)
  const [exiting, setExiting] = useState(false)
  const enterButtonRef = useRef<HTMLButtonElement>(null)
  const exitTimerRef = useRef<number | undefined>(undefined)

  const ready = progress >= 100
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress / 100)

  useEffect(() => {
    if (entered) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [entered])

  useEffect(() => {
    if (entered || ready) return
    const reducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const interval = window.setInterval(() => {
      setProgress(current => {
        const next = reducedMotion ? 100 : Math.min(100, current + 5)
        if (next >= 100) {
          window.clearInterval(interval)
        }
        return next
      })
    }, reducedMotion ? 0 : 40)

    return () => {
      window.clearInterval(interval)
    }
  }, [entered, ready])

  useEffect(() => {
    if (!entered && ready && !exiting) {
      enterButtonRef.current?.focus()
    }
  }, [entered, ready, exiting])

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== undefined) {
        window.clearTimeout(exitTimerRef.current)
      }
    }
  }, [])

  const handleEnter = useCallback(() => {
    if (!ready || exiting) return
    const reducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const finalize = () => {
      markEntered()
      document.getElementById('main-content')?.focus()
    }

    if (reducedMotion) {
      finalize()
      return
    }

    setExiting(true)
    exitTimerRef.current = window.setTimeout(finalize, 300)
  }, [ready, exiting])

  if (entered) return null

  return (
    <div
      className={`entry-gate${exiting ? ' entry-gate-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-gate-title"
    >
      <div className="entry-bar">
        <span>twice over</span>
        <span>{ready ? 'sys.01 // ready' : 'sys.01 // boot'}</span>
      </div>

      <div className="entry-stage">
        <div
          className="entry-horizon"
          role="progressbar"
          aria-label="Site initialization progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="entry-horizon-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="entry-halo-wrap" aria-hidden="true">
          <svg className="entry-halo-svg" viewBox="0 0 140 140" fill="none">
            <defs>
              <linearGradient id="entry-pastel-core" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#d8e7f3" />
                <stop offset="50%" stopColor="#e4e1f2" />
                <stop offset="100%" stopColor="#dcebe3" />
              </linearGradient>
            </defs>
            <circle cx="70" cy="70" r="63" stroke="#dcdfe4" strokeWidth="1" />
            <circle cx="70" cy="70" r={RING_RADIUS} stroke="#efefe9" strokeWidth="2" />
            <circle
              cx="70"
              cy="70"
              r={RING_RADIUS}
              stroke="#15171c"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
            <circle cx="70" cy="70" r="44" stroke="#c1c6d0" strokeWidth="1" strokeDasharray="2 5" />
            <circle cx="70" cy="70" r="24" fill="url(#entry-pastel-core)" opacity="0.82" />
            <circle cx="70" cy="70" r="4" fill="#fcfcfa" stroke="#c1c6d0" strokeWidth="1" />
          </svg>
        </div>

        <div className="entry-copy">
          <h2 id="entry-gate-title" className="entry-brand">twice over</h2>
          <p className="entry-subline">
            {ready ? 'spatial index calibrated' : 'calibrating spatial index'}
          </p>
        </div>

        <button
          ref={enterButtonRef}
          id="enter-site-button"
          type="button"
          className="entry-action"
          disabled={!ready || exiting}
          onClick={handleEnter}
        >
          <span>{ready ? 'Enter portal' : 'Calibrating'}</span>
          <span aria-hidden="true">{ready ? '→' : '···'}</span>
        </button>
      </div>

      <div className="entry-bar">
        <span>chaddytwiceover</span>
        <span className="entry-counter">{String(progress).padStart(3, '0')}%</span>
      </div>
    </div>
  )
}

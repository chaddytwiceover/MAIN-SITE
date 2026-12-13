'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'twiceover:entered'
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
    exitTimerRef.current = window.setTimeout(finalize, 260)
  }, [ready, exiting])

  if (entered) return null

  return (
    <div
      className={`entry-gate${exiting ? ' entry-gate-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-gate-title"
    >
      <div className="entry-module">
        <div className="entry-telemetry">
          <span>{ready ? 'sys.ready' : 'sys.init'}</span>
          <span className="entry-percent">{String(progress).padStart(3, '0')}%</span>
        </div>

        <div className="entry-identity">
          <h2 id="entry-gate-title" className="entry-brand">
            twice over<span>.</span>
          </h2>
          <p className="entry-subline">chaddytwiceover // interactive lab</p>
        </div>

        <div
          className="entry-rail"
          role="progressbar"
          aria-label="Site initialization progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="entry-fill" style={{ width: `${progress}%` }} />
        </div>

        <button
          ref={enterButtonRef}
          id="enter-site-button"
          type="button"
          className="entry-action"
          disabled={!ready || exiting}
          onClick={handleEnter}
        >
          <span>{ready ? 'Enter site' : 'Initializing'}</span>
          <span aria-hidden="true">{ready ? '→' : '···'}</span>
        </button>
      </div>
    </div>
  )
}

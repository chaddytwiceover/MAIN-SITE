import { act, fireEvent, render, screen } from '@testing-library/react'
import EntryGate, { resetEntryGateForTests } from './EntryGate'

describe('EntryGate', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    window.sessionStorage.clear()
    delete document.documentElement.dataset.entered
    document.body.style.overflow = ''
    resetEntryGateForTests()
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: jest.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      })),
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  it('counts progress from 0% to 100%, unlocks Enter portal, and persists entry in sessionStorage', () => {
    render(
      <>
        <EntryGate />
        <main id="main-content" tabIndex={-1}>Site content</main>
      </>
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('hidden')

    const button = screen.getByRole('button', { name: /Calibrating/i })
    expect(button).toBeDisabled()
    expect(screen.getByText('000%')).toBeInTheDocument()

    act(() => {
      jest.advanceTimersByTime(1000)
    })

    const enterButton = screen.getByRole('button', { name: /Enter portal/i })
    expect(enterButton).toBeEnabled()
    expect(enterButton).toHaveFocus()
    expect(screen.getByText('100%')).toBeInTheDocument()

    fireEvent.click(enterButton)
    act(() => {
      jest.advanceTimersByTime(350)
    })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(window.sessionStorage.getItem('twiceover:entered')).toBe('1')
    expect(document.documentElement.dataset.entered).toBe('true')
    expect(document.body.style.overflow).toBe('')
    expect(document.getElementById('main-content')).toHaveFocus()
  })

  it('skips rendering when the visitor has already entered during the current session', () => {
    window.sessionStorage.setItem('twiceover:entered', '1')
    render(<EntryGate />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('completes immediately and dismisses without transition delay when reduced motion is preferred', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: jest.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      })),
    })

    render(<EntryGate />)

    act(() => {
      jest.advanceTimersByTime(10)
    })

    const enterButton = screen.getByRole('button', { name: /Enter portal/i })
    expect(enterButton).toBeEnabled()

    fireEvent.click(enterButton)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(window.sessionStorage.getItem('twiceover:entered')).toBe('1')
  })
})

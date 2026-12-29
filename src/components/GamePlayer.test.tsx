import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import GamePlayer from './GamePlayer'

const setFullscreen = (enabled: boolean, element: Element | null = null) => {
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: enabled })
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: element })
}

describe('GamePlayer', () => {
  beforeEach(() => {
    document.body.style.overflow = ''
    setFullscreen(false)
  })
  afterEach(() => {
    jest.restoreAllMocks()
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: undefined })
  })

  it('locks page scrolling, links back to the Lab and has no info button', () => {
    document.body.style.overflow = 'auto'
    const { unmount } = render(<GamePlayer title="Flower Quest" url="https://flowerquest.vercel.app/" />)
    const frame = screen.getByTitle('Flower Quest')
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-downloads')
    expect(frame).toHaveAttribute('src', 'https://flowerquest.vercel.app/')
    expect(document.body.style.overflow).toBe('hidden')
    expect(screen.getByRole('link', { name: 'Back to Lab' })).toHaveAttribute('href', expect.stringMatching(/^\/lab\/?$/))
    expect(screen.queryByRole('button', { name: 'Game info' })).toBeNull()
    unmount()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('always offers the game in a new tab', () => {
    render(<GamePlayer title="Game" url="https://flowerquest.vercel.app/" />)
    const link = screen.getByRole('link', { name: 'Open in new tab' })
    expect(link).toHaveAttribute('href', 'https://flowerquest.vercel.app/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('switches its label with native fullscreen', async () => {
    setFullscreen(true)
    const request = jest.fn().mockResolvedValue(undefined)
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: request })
    const { container } = render(<GamePlayer title="Fighter" url="https://south-florida-fighter.vercel.app/" />)
    const frame = screen.getByTitle('Fighter') as HTMLIFrameElement
    jest.spyOn(frame.contentWindow!, 'focus').mockImplementation(() => {})
    fireEvent.click(screen.getByRole('button', { name: 'Full screen' }))
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1))
    setFullscreen(true, container.firstElementChild)
    act(() => void document.dispatchEvent(new Event('fullscreenchange')))
    expect(screen.getByRole('button', { name: 'Exit full screen' })).toBeVisible()
    setFullscreen(true)
    act(() => void document.dispatchEvent(new Event('fullscreenchange')))
    expect(screen.getByRole('button', { name: 'Full screen' })).toBeVisible()
  })

  it('stays playable if the browser rejects fullscreen, and cleans up on navigation', async () => {
    setFullscreen(true)
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: jest.fn().mockRejectedValue(new Error('Unavailable')) })
    const { unmount } = render(<GamePlayer title="Game" url="https://flowerquest.vercel.app/" />)
    const frame = screen.getByTitle('Game') as HTMLIFrameElement
    const focus = jest.spyOn(frame.contentWindow!, 'focus').mockImplementation(() => {})
    fireEvent.click(screen.getByRole('button', { name: 'Full screen' }))
    await waitFor(() => expect(focus).toHaveBeenCalled())
    unmount()
    expect(document.body.style.overflow).toBe('')
  })

  it('offers no full screen button where the browser has none', () => {
    render(<GamePlayer title="Game" url="https://flowerquest.vercel.app/" />)
    expect(screen.queryByRole('button', { name: 'Full screen' })).toBeNull()
  })
})

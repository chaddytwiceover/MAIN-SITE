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

  it('opens filling the window, and keeps the same game when shrinking and playing again', async () => {
    document.body.style.overflow = 'auto'
    const { container } = render(<GamePlayer title="Flower Quest" url="https://flowerquest.vercel.app/" />)
    const frame = screen.getByTitle('Flower Quest') as HTMLIFrameElement
    const focus = jest.spyOn(frame.contentWindow!, 'focus').mockImplementation(() => {})
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-downloads')
    expect(frame).toHaveAttribute('src', 'https://flowerquest.vercel.app/')
    expect(container.firstChild).toHaveClass('lab-game-player-expanded')
    expect(document.body.style.overflow).toBe('hidden')
    expect(screen.getByRole('link', { name: 'Back to Lab' })).toHaveAttribute('href', expect.stringMatching(/^\/lab\/?$/))

    fireEvent.click(screen.getByRole('button', { name: 'Game info' }))
    await waitFor(() => expect(document.body.style.overflow).toBe('auto'))
    expect(container.firstChild).not.toHaveClass('lab-game-player-expanded')
    expect(screen.getByRole('button', { name: 'Play' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    expect(container.firstChild).toHaveClass('lab-game-player-expanded')
    expect(document.body.style.overflow).toBe('hidden')
    expect(focus).toHaveBeenCalled()
    expect(screen.getByTitle('Flower Quest')).toBe(frame)
  })

  it('still fills the window after native fullscreen ends', async () => {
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
    expect(container.firstChild).toHaveClass('lab-game-player-expanded')
  })

  it('stays playable if the browser rejects fullscreen, and cleans up on navigation', async () => {
    setFullscreen(true)
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: jest.fn().mockRejectedValue(new Error('Unavailable')) })
    const { container, unmount } = render(<GamePlayer title="Game" url="https://flowerquest.vercel.app/" />)
    const frame = screen.getByTitle('Game') as HTMLIFrameElement
    const focus = jest.spyOn(frame.contentWindow!, 'focus').mockImplementation(() => {})
    fireEvent.click(screen.getByRole('button', { name: 'Full screen' }))
    await waitFor(() => expect(focus).toHaveBeenCalled())
    expect(container.firstChild).toHaveClass('lab-game-player-expanded')
    unmount()
    expect(document.body.style.overflow).toBe('')
  })

  it('offers no full screen button where the browser has none, and leaves on Escape', () => {
    render(<GamePlayer title="Game" url="https://flowerquest.vercel.app/" />)
    expect(screen.queryByRole('button', { name: 'Full screen' })).toBeNull()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Play' })).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })
})

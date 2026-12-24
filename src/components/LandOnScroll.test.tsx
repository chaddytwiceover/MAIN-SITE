import { act, render, screen } from '@testing-library/react'
import LandOnScroll from './LandOnScroll'

let notify: (entries: { target: Element; isIntersecting: boolean; intersectionRatio: number }[]) => void
const observer = { observe: jest.fn(), unobserve: jest.fn(), disconnect: jest.fn() }

function renderCards() {
  return render(
    <LandOnScroll aria-label="Projects">
      <article data-testid="on-screen" />
      <article data-testid="below-1" />
      <article data-testid="below-2" />
    </LandOnScroll>
  )
}

describe('LandOnScroll', () => {
  beforeEach(() => {
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return { top: this.dataset.testid === 'on-screen' ? 100 : window.innerHeight + 100 } as DOMRect
    })
    window.IntersectionObserver = jest.fn(callback => {
      notify = callback
      return observer
    }) as unknown as typeof IntersectionObserver
  })

  afterEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
    Reflect.deleteProperty(window, 'IntersectionObserver')
  })

  it('holds back only the cards below the screen', () => {
    renderCards()
    expect(screen.getByTestId('on-screen')).not.toHaveAttribute('data-land')
    expect(screen.getByTestId('below-1')).toHaveAttribute('data-land', 'waiting')
    expect(screen.getByTestId('below-2')).toHaveAttribute('data-land', 'waiting')
  })

  it('releases each card once as it scrolls into view', () => {
    renderCards()
    const first = screen.getByTestId('below-1')
    const second = screen.getByTestId('below-2')

    act(() => notify([{ target: first, isIntersecting: true, intersectionRatio: 0.2 }, { target: second, isIntersecting: false, intersectionRatio: 0 }]))

    expect(first).not.toHaveAttribute('data-land')
    expect(observer.unobserve).toHaveBeenCalledWith(first)
    expect(second).toHaveAttribute('data-land', 'waiting')
  })

  it('keeps a card waiting while only its edge is on screen', () => {
    renderCards()
    const card = screen.getByTestId('below-1')

    act(() => notify([{ target: card, isIntersecting: true, intersectionRatio: 0.02 }]))

    expect(card).toHaveAttribute('data-land', 'waiting')
    expect(observer.unobserve).not.toHaveBeenCalled()
  })

  it('staggers cards that arrive together', () => {
    renderCards()
    const first = screen.getByTestId('below-1')
    const second = screen.getByTestId('below-2')

    act(() => notify([{ target: first, isIntersecting: true, intersectionRatio: 0.2 }, { target: second, isIntersecting: true, intersectionRatio: 0.2 }]))

    expect(first.style.getPropertyValue('--i')).toBe('0')
    expect(second.style.getPropertyValue('--i')).toBe('1')
  })

  it('leaves every card visible when IntersectionObserver is missing', () => {
    Reflect.deleteProperty(window, 'IntersectionObserver')
    renderCards()
    expect(screen.getByTestId('below-1')).not.toHaveAttribute('data-land')
  })
})

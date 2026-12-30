import { act, render, screen } from '@testing-library/react'
import NewYearCountdown from './NewYearCountdown'

describe('NewYearCountdown', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('shows the days and time left until local midnight', () => {
    jest.setSystemTime(new Date(2026, 11, 30, 21, 58, 57))
    render(<NewYearCountdown />)
    expect(screen.getByText('1d 02:01:03 to 2027')).toBeInTheDocument()
  })

  it('switches to the greeting at midnight and stops its timer', () => {
    jest.setSystemTime(new Date(2026, 11, 31, 23, 59, 59))
    render(<NewYearCountdown />)
    expect(screen.getByText('00:00:01 to 2027')).toBeInTheDocument()

    act(() => jest.advanceTimersByTime(1000))

    expect(screen.getByText('Happy New Year!')).toBeInTheDocument()
    expect(jest.getTimerCount()).toBe(0)
  })

  it('keeps the greeting, with no timer, once 2027 has started', () => {
    jest.setSystemTime(new Date(2027, 0, 5))
    render(<NewYearCountdown />)
    expect(screen.getByText('Happy New Year!')).toBeInTheDocument()
    expect(jest.getTimerCount()).toBe(0)
  })
})

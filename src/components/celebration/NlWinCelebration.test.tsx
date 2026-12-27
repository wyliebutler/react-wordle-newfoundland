import { render, screen } from '@testing-library/react'
import React from 'react'

import { NlWinCelebration } from './NlWinCelebration'

describe('NlWinCelebration', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    })
  })

  test('does not render active celebration overlay when burstCount is 0', () => {
    render(<NlWinCelebration burstCount={0} />)
    expect(screen.queryByTestId('nl-win-celebration')).not.toBeInTheDocument()
  })

  test('launches cod fish, snow crab, and moose particles when burstCount increments', () => {
    const { rerender } = render(<NlWinCelebration burstCount={0} />)
    rerender(<NlWinCelebration burstCount={1} />)

    const overlay = screen.getByTestId('nl-win-celebration')
    expect(overlay).toBeInTheDocument()

    const codEls = overlay.querySelectorAll('[data-critter="cod"]')
    const crabEls = overlay.querySelectorAll('[data-critter="crab"]')
    const mooseEls = overlay.querySelectorAll('[data-critter="moose"]')

    expect(codEls.length).toBeGreaterThan(5)
    expect(crabEls.length).toBeGreaterThan(5)
    expect(mooseEls.length).toBeGreaterThan(5)
  })
})

import { fireEvent, render, screen } from '@testing-library/react'
import React from 'react'

import * as pwaInstall from '../../lib/pwaInstall'
import { PullToRefresh } from './PullToRefresh'

describe('PullToRefresh', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('stays hidden until user drags downward from upper screen', () => {
    render(<PullToRefresh />)
    expect(screen.queryByTestId('pwa-pull-to-refresh')).not.toBeInTheDocument()

    fireEvent.touchStart(window, {
      touches: [{ clientX: 160, clientY: 80 }],
    })
    fireEvent.touchMove(window, {
      touches: [{ clientX: 162, clientY: 160 }],
    })

    expect(screen.getByTestId('pwa-pull-to-refresh')).toBeInTheDocument()
  })

  test('triggers refreshPwaApp when pulled past threshold and released', () => {
    const refreshSpy = jest
      .spyOn(pwaInstall, 'refreshPwaApp')
      .mockResolvedValue()

    render(<PullToRefresh />)

    fireEvent.touchStart(window, {
      touches: [{ clientX: 180, clientY: 60 }],
    })
    fireEvent.touchMove(window, {
      touches: [{ clientX: 180, clientY: 240 }],
    })
    fireEvent.touchEnd(window)

    expect(refreshSpy).toHaveBeenCalledTimes(1)
  })
})

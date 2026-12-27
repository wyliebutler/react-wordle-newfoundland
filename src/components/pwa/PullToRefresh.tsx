import { RefreshIcon } from '@heroicons/react/outline'
import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { refreshPwaApp } from '../../lib/pwaInstall'

const ENGAGE_DRAG_PX = 18
const TRIGGER_PULL_PX = 66
const MAX_PULL_PX = 102

function hasScrolledAncestor(target: EventTarget | null): boolean {
  let node = target instanceof HTMLElement ? target : null
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.scrollTop > 0 || node.getAttribute('role') === 'dialog') {
      return true
    }
    const tag = node.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return true
    }
    node = node.parentElement
  }
  return typeof window !== 'undefined' && window.scrollY > 0
}

export const PullToRefresh = () => {
  const [pullPx, setPullPx] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const pullPxRef = useRef(0)
  const isRefreshingRef = useRef(false)
  const trackingRef = useRef(false)
  const engagedRef = useRef(false)
  const startXRef = useRef(0)
  const startYRef = useRef(0)

  useEffect(() => {
    isRefreshingRef.current = isRefreshing
  }, [isRefreshing])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const onTouchStart = (e: TouchEvent) => {
      if (isRefreshingRef.current || e.touches.length !== 1) {
        trackingRef.current = false
        return
      }

      const touch = e.touches[0]
      const vh = window.innerHeight || 800
      // Only start pull-to-refresh from the upper 58% of the screen
      // so fast thumb swipes on the bottom keyboard never trigger it
      if (touch.clientY > vh * 0.58 || hasScrolledAncestor(e.target)) {
        trackingRef.current = false
        engagedRef.current = false
        return
      }

      trackingRef.current = true
      engagedRef.current = false
      startXRef.current = touch.clientX
      startYRef.current = touch.clientY
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!trackingRef.current || isRefreshingRef.current) return
      if (e.touches.length !== 1) {
        trackingRef.current = false
        engagedRef.current = false
        pullPxRef.current = 0
        setPullPx(0)
        return
      }

      if (window.scrollY > 0) {
        trackingRef.current = false
        engagedRef.current = false
        pullPxRef.current = 0
        setPullPx(0)
        return
      }

      const touch = e.touches[0]
      const dx = touch.clientX - startXRef.current
      const dy = touch.clientY - startYRef.current

      if (!engagedRef.current) {
        if (dy < -8 || Math.abs(dx) > 24) {
          trackingRef.current = false
          return
        }
        if (dy >= ENGAGE_DRAG_PX && dy > Math.abs(dx) * 1.45) {
          engagedRef.current = true
        } else {
          return
        }
      }

      if (dy <= ENGAGE_DRAG_PX) {
        pullPxRef.current = 0
        setPullPx(0)
        return
      }

      if (e.cancelable) {
        e.preventDefault()
      }

      const damped = Math.min((dy - ENGAGE_DRAG_PX) * 0.48, MAX_PULL_PX)
      pullPxRef.current = damped
      setPullPx(damped)
    }

    const finishGesture = () => {
      if (!trackingRef.current && !engagedRef.current) return
      const finalPull = pullPxRef.current
      trackingRef.current = false
      engagedRef.current = false

      if (finalPull >= TRIGGER_PULL_PX && !isRefreshingRef.current) {
        isRefreshingRef.current = true
        setIsRefreshing(true)
        pullPxRef.current = TRIGGER_PULL_PX
        setPullPx(TRIGGER_PULL_PX)
        refreshPwaApp()
      } else {
        pullPxRef.current = 0
        setPullPx(0)
      }
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', finishGesture, { passive: true })
    window.addEventListener('touchcancel', finishGesture, { passive: true })

    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', finishGesture)
      window.removeEventListener('touchcancel', finishGesture)
    }
  }, [])

  if (pullPx <= 0 && !isRefreshing) {
    return null
  }

  const isReady = pullPx >= TRIGGER_PULL_PX
  const translateY = isRefreshing ? 16 : Math.min(pullPx * 0.65, 54) - 36
  const opacity = isRefreshing ? 1 : Math.min(1, pullPx / 34)
  const iconRotation = Math.round((pullPx / TRIGGER_PULL_PX) * 210)

  const indicator = (
    <div
      data-testid="pwa-pull-to-refresh"
      aria-live="polite"
      style={{
        transform: `translate3d(-50%, ${translateY.toFixed(1)}px, 0)`,
        opacity: opacity.toFixed(2),
      }}
      className="pointer-events-none fixed left-1/2 top-2 z-[75] flex select-none items-center gap-2 rounded-full border border-amber-300/70 bg-[#0b2545]/95 px-4 py-2 text-xs font-bold tracking-wide text-white shadow-xl backdrop-blur-md"
    >
      <RefreshIcon
        style={
          isRefreshing ? undefined : { transform: `rotate(${iconRotation}deg)` }
        }
        className={`h-4 w-4 shrink-0 text-amber-300 ${
          isRefreshing ? 'animate-spin' : 'transition-transform duration-75'
        }`}
      />
      <span>
        {isRefreshing
          ? 'Updating NL Wordle…'
          : isReady
          ? 'Release to update NL Wordle'
          : 'Pull down to refresh'}
      </span>
    </div>
  )

  return typeof document !== 'undefined'
    ? createPortal(indicator, document.body)
    : indicator
}

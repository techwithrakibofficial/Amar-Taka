import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

// jsdom does not implement scrolling; the app scrolls to top on tab changes.
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo

// Keep device-capability detection deterministic inside jsdom.
Object.defineProperty(window.navigator, 'hardwareConcurrency', {
  value: 8,
  configurable: true,
})
Object.defineProperty(window.navigator, 'deviceMemory', {
  value: 8,
  configurable: true,
})

// Framer Motion's layout features expect ResizeObserver in the browser.
if (!globalThis.ResizeObserver) {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver =
    ResizeObserverMock as unknown as typeof ResizeObserver
}

// jsdom has no matchMedia; provide a minimal, controllable implementation.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

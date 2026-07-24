import '@testing-library/jest-dom'
import { afterEach, beforeEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom in this environment doesn't ship a working localStorage, so provide a
// small in-memory implementation for tests that rely on persistence.
class MemoryStorage {
  #store = new Map()
  get length() {
    return this.#store.size
  }
  key(i) {
    return [...this.#store.keys()][i] ?? null
  }
  getItem(k) {
    return this.#store.has(k) ? this.#store.get(k) : null
  }
  setItem(k, v) {
    this.#store.set(k, String(v))
  }
  removeItem(k) {
    this.#store.delete(k)
  }
  clear() {
    this.#store.clear()
  }
}

Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: new MemoryStorage(),
})

// Auto-confirm window.confirm() (used by the delete button).
window.confirm = () => true

beforeEach(() => {
  window.localStorage.clear()
})

// Ensure the DOM is reset between tests.
afterEach(() => {
  cleanup()
})

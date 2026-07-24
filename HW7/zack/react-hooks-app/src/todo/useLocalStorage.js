import { useEffect, useState } from 'react'

/**
 * Persist a piece of state to localStorage.
 *
 * Reads the initial value from storage lazily (so we only touch localStorage
 * once), and writes back whenever the value changes.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Ignore write errors (e.g. storage full or unavailable).
    }
  }, [key, value])

  return [value, setValue]
}

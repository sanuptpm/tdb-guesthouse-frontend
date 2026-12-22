import { useEffect, useRef } from 'react'

/**
 * After the devotee picks another page, move focus to the top of the new page
 * (once it has loaded), so keyboard and screen reader users don't stay on a
 * pagination button at the bottom of a list that changed above them.
 *
 * `loadedPage` is the data currently shown; focus moves when it changes after
 * `pageChanged()` was called, and never on the first load.
 */
export function useFocusAfterPageChange<T extends HTMLElement>(loadedPage: unknown) {
  const ref = useRef<T>(null)
  const pending = useRef(false)
  useEffect(() => {
    if (pending.current && loadedPage !== undefined) {
      pending.current = false
      ref.current?.focus()
    }
  }, [loadedPage])
  return {
    ref,
    pageChanged: () => {
      pending.current = true
    },
  }
}

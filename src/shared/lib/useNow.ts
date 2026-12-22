import { useEffect, useState } from 'react'

/** The current time, refreshed periodically so time-based rules (check-in passed) update while the page is open. */
export function useNow(refreshMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), refreshMs)
    return () => clearInterval(timer)
  }, [refreshMs])
  return now
}

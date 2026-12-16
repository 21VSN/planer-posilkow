import { useEffect, useState } from 'react'
import { fromKey, toKey } from './dates'

/** Dzisiejsza data (północ), odświeżana co minutę – po północy „dziś” przeskakuje samo. */
export function useToday(): Date {
  const [today, setToday] = useState(() => fromKey(toKey(new Date())))

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = toKey(new Date())
      setToday((prev) => (toKey(prev) === now ? prev : fromKey(now)))
    }, 60_000)
    return () => window.clearInterval(id)
  }, [])

  return today
}

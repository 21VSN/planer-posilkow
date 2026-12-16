import { useEffect, useState } from 'react'

const PREFIX = 'co-na-obiad:'

/** useState zapisywany w localStorage pod kluczem z prefiksem aplikacji. */
export function useLocalStorage<T>(key: string, initial: T | (() => T)) {
  const fullKey = PREFIX + key
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(fullKey)
      if (raw != null) return JSON.parse(raw) as T
    } catch {
      // uszkodzone dane – wracamy do wartości domyślnej
    }
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })

  useEffect(() => {
    try {
      localStorage.setItem(fullKey, JSON.stringify(value))
    } catch {
      // brak miejsca lub tryb prywatny – aplikacja działa dalej bez zapisu
    }
  }, [fullKey, value])

  return [value, setValue] as const
}

export function newId(): string {
  return crypto.randomUUID()
}

/** Tekst do wyszukiwania: małe litery, bez polskich znaków (np. „zur” znajdzie „Żurek”). */
export function fold(text: string): string {
  return text
    .toLocaleLowerCase('pl')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ł/g, 'l')
}

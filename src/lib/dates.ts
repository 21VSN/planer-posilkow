/** Data lokalna jako klucz RRRR-MM-DD (bez przesunięcia do UTC). */
export function toKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  r.setDate(r.getDate() + n)
  return r
}

/** Poniedziałek tygodnia, w którym leży podana data. */
export function startOfWeek(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const daysSinceMonday = (r.getDay() + 6) % 7
  r.setDate(r.getDate() - daysSinceMonday)
  return r
}

export function weekDays(start: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

const rangeFormat = new Intl.DateTimeFormat('pl-PL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function formatWeekRange(start: Date): string {
  return rangeFormat.formatRange(start, addDays(start, 6))
}

const weekdayFormat = new Intl.DateTimeFormat('pl-PL', { weekday: 'long' })
const shortDateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' })

export function formatWeekday(d: Date): string {
  const name = weekdayFormat.format(d)
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export function formatShortDate(d: Date): string {
  return shortDateFormat.format(d)
}

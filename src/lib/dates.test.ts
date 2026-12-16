import { describe, expect, it } from 'vitest'
import { addDays, formatWeekRange, fromKey, startOfWeek, toKey, weekDays } from './dates'

describe('daty', () => {
  it('tydzień zaczyna się w poniedziałek', () => {
    expect(toKey(startOfWeek(new Date(2026, 11, 16)))).toBe('2026-12-14') // środa
    expect(toKey(startOfWeek(new Date(2026, 11, 20)))).toBe('2026-12-14') // niedziela
    expect(toKey(startOfWeek(new Date(2026, 11, 14)))).toBe('2026-12-14') // poniedziałek
  })

  it('obsługuje przełom roku', () => {
    const start = startOfWeek(new Date(2027, 0, 1))
    expect(toKey(start)).toBe('2026-12-28')
    expect(weekDays(start).map(toKey).at(-1)).toBe('2027-01-03')
  })

  it('klucz daty działa w obie strony', () => {
    expect(toKey(fromKey('2026-03-29'))).toBe('2026-03-29')
    expect(toKey(addDays(fromKey('2026-03-28'), 1))).toBe('2026-03-29')
  })

  it('formatuje zakres tygodnia po polsku', () => {
    expect(formatWeekRange(new Date(2026, 11, 14))).toMatch(/14.20 grudnia 2026/)
  })
})

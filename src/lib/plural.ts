/**
 * Polska odmiana po liczebniku: [1, 2–4 (oraz ułamki), 5+].
 * Np. plural(3, ['posiłek', 'posiłki', 'posiłków']) → 'posiłki'.
 */
export function plural(n: number, forms: readonly [string, string, string]): string {
  if (!Number.isInteger(n)) return forms[1]
  if (n === 1) return forms[0]
  const lastDigit = Math.abs(n) % 10
  const lastTwo = Math.abs(n) % 100
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return forms[1]
  return forms[2]
}

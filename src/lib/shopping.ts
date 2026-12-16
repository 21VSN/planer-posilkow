import { AISLES, MEALS } from '../constants'
import type { Plan, Quantity, Recipe, ShoppingItem, Unit } from '../types'
import { plural } from './plural'

const BASE_UNITS: Partial<Record<Unit, { base: Unit; factor: number }>> = {
  kg: { base: 'g', factor: 1000 },
  l: { base: 'ml', factor: 1000 },
}

/** Jednostki, których nie kupuje się „w kawałkach” – zaokrąglamy w górę. */
const WHOLE_UNITS = new Set<Unit>(['szt.', 'opak.', 'pęczek', 'ząbek', 'kromka'])

export function normalize(amount: number, unit: Unit): Quantity {
  const conv = BASE_UNITS[unit]
  return conv ? { amount: amount * conv.factor, unit: conv.base } : { amount, unit }
}

export function itemKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pl')
}

const aisleOrder = new Map(AISLES.map((a, i) => [a.id, i]))

/**
 * Zbiera składniki wszystkich posiłków zaplanowanych w podanych dniach,
 * przelicza je na liczbę porcji z planu i sumuje ten sam produkt
 * (osobno dla każdej jednostki; kg i l są sprowadzane do g i ml).
 */
export function buildShoppingList(plan: Plan, recipes: Recipe[], dateKeys: string[]): ShoppingItem[] {
  const byId = new Map(recipes.map((r) => [r.id, r]))
  const items = new Map<string, ShoppingItem>()

  for (const dateKey of dateKeys) {
    const day = plan[dateKey]
    if (!day) continue
    for (const { id: meal } of MEALS) {
      const planned = day[meal]
      if (!planned) continue
      const recipe = byId.get(planned.recipeId)
      if (!recipe) continue
      const scale = planned.servings / (recipe.servings || 1)

      for (const ing of recipe.ingredients) {
        const name = ing.name.trim()
        if (!name) continue
        const qty = normalize(ing.amount * scale, ing.unit)
        const key = itemKey(name)
        let item = items.get(key)
        if (!item) {
          item = { key, name, quantities: [], aisle: ing.aisle, sources: [] }
          items.set(key, item)
        }
        if (!item.sources.includes(recipe.name)) item.sources.push(recipe.name)
        if (!(qty.amount > 0)) continue
        const same = item.quantities.find((q) => q.unit === qty.unit)
        if (same) same.amount += qty.amount
        else item.quantities.push(qty)
      }
    }
  }

  return [...items.values()].sort(
    (a, b) =>
      (aisleOrder.get(a.aisle) ?? 99) - (aisleOrder.get(b.aisle) ?? 99) ||
      a.name.localeCompare(b.name, 'pl'),
  )
}

/** Formy: [1, 2–4 i ułamki, 5+]. */
const UNIT_FORMS: Partial<Record<Unit, [string, string, string]>> = {
  łyżka: ['łyżka', 'łyżki', 'łyżek'],
  łyżeczka: ['łyżeczka', 'łyżeczki', 'łyżeczek'],
  szklanka: ['szklanka', 'szklanki', 'szklanek'],
  pęczek: ['pęczek', 'pęczki', 'pęczków'],
  ząbek: ['ząbek', 'ząbki', 'ząbków'],
  kromka: ['kromka', 'kromki', 'kromek'],
  szczypta: ['szczypta', 'szczypty', 'szczypt'],
}

export function unitLabel(amount: number, unit: Unit): string {
  const forms = UNIT_FORMS[unit]
  return forms ? plural(amount, forms) : unit
}

const numberFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 3 })

/** Miary kuchenne – zaokrąglamy w górę do pół łyżki/szklanki. */
const MEASURE_UNITS = new Set<Unit>(['łyżka', 'łyżeczka', 'szklanka', 'szczypta'])

function roundUp(value: number, step: number): number {
  return Math.ceil(value / step - 1e-6) * step
}

/**
 * Ilość do wyświetlenia, np. „1,3 kg”, „3 szt.”, „1,5 łyżki”; pusty napis dla „do smaku”.
 * Domyślnie zaokrągla w górę do ilości, które da się kupić i odmierzyć
 * (przeliczanie porcji daje np. 666,67 g → „670 g”). `exact` pokazuje liczbę tak, jak wpisano.
 */
export function formatAmount(amount: number, unit: Unit, exact = false): string {
  if (!(amount > 0)) return ''
  let value = amount
  let shownUnit = unit
  if (exact) {
    value = Math.round(value * 1000) / 1000
  } else if (unit === 'g' || unit === 'ml') {
    value = roundUp(value, value <= 10 ? 1 : value <= 100 ? 5 : value <= 1000 ? 10 : 50)
    if (value >= 1000) {
      value = Math.round(value) / 1000
      shownUnit = unit === 'g' ? 'kg' : 'l'
    }
  } else if (WHOLE_UNITS.has(unit)) {
    value = roundUp(value, 1)
  } else if (MEASURE_UNITS.has(unit)) {
    value = roundUp(value, 0.5)
  } else {
    value = Math.round(value * 100) / 100
  }
  return `${numberFormat.format(value)} ${unitLabel(value, shownUnit)}`
}

export function formatQuantities(quantities: Quantity[]): string {
  return quantities
    .map((q) => formatAmount(q.amount, q.unit))
    .filter(Boolean)
    .join(' + ')
}

/** Parsuje liczbę wpisaną po polsku („1,5”) lub po angielsku („1.5”); pusty tekst = 0. */
export function parseAmount(text: string): number {
  const t = text.trim().replace(',', '.')
  if (t === '') return 0
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 ? n : NaN
}

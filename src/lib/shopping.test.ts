import { describe, expect, it } from 'vitest'
import type { Plan, Recipe } from '../types'
import { buildShoppingList, formatAmount, formatQuantities, parseAmount, unitLabel } from './shopping'

const recipes: Recipe[] = [
  {
    id: 'a',
    name: 'Zupa',
    mealTypes: ['obiad'],
    servings: 2,
    minutes: 30,
    steps: '',
    ingredients: [
      { id: '1', name: 'Cebula', amount: 1, unit: 'szt.', aisle: 'warzywa' },
      { id: '2', name: 'bulion', amount: 0.75, unit: 'l', aisle: 'przyprawy' },
      { id: '3', name: 'sól', amount: 0, unit: 'szczypta', aisle: 'przyprawy' },
    ],
  },
  {
    id: 'b',
    name: 'Sos',
    mealTypes: ['kolacja'],
    servings: 4,
    minutes: 20,
    steps: '',
    ingredients: [
      { id: '1', name: 'cebula ', amount: 2, unit: 'szt.', aisle: 'warzywa' },
      { id: '2', name: 'bulion', amount: 500, unit: 'ml', aisle: 'przyprawy' },
      { id: '3', name: 'jogurt', amount: 3, unit: 'łyżka', aisle: 'nabial' },
    ],
  },
]

describe('buildShoppingList', () => {
  it('sumuje ten sam produkt z różnych przepisów i przelicza porcje', () => {
    const plan: Plan = {
      '2026-12-14': { obiad: { recipeId: 'a', servings: 4 } }, // x2
      '2026-12-15': { kolacja: { recipeId: 'b', servings: 2 } }, // x0.5
    }
    const list = buildShoppingList(plan, recipes, ['2026-12-14', '2026-12-15'])
    const byKey = Object.fromEntries(list.map((i) => [i.key, i]))

    expect(byKey['cebula'].quantities).toEqual([{ amount: 3, unit: 'szt.' }])
    expect(byKey['cebula'].sources).toEqual(['Zupa', 'Sos'])
    // 0,75 l × 2 = 1500 ml, plus 500 ml × 0,5 = 250 ml
    expect(byKey['bulion'].quantities).toEqual([{ amount: 1750, unit: 'ml' }])
    expect(byKey['jogurt'].quantities).toEqual([{ amount: 1.5, unit: 'łyżka' }])
  })

  it('zostawia składniki „do smaku” bez ilości', () => {
    const plan: Plan = { '2026-12-14': { obiad: { recipeId: 'a', servings: 2 } } }
    const sol = buildShoppingList(plan, recipes, ['2026-12-14']).find((i) => i.key === 'sól')
    expect(sol?.quantities).toEqual([])
  })

  it('pomija dni spoza zakresu i usunięte przepisy', () => {
    const plan: Plan = {
      '2026-12-14': { obiad: { recipeId: 'nie-ma', servings: 2 } },
      '2026-12-21': { obiad: { recipeId: 'a', servings: 2 } },
    }
    expect(buildShoppingList(plan, recipes, ['2026-12-14'])).toEqual([])
  })

  it('sortuje według działów sklepu', () => {
    const plan: Plan = { '2026-12-15': { kolacja: { recipeId: 'b', servings: 4 } } }
    const aisles = buildShoppingList(plan, recipes, ['2026-12-15']).map((i) => i.aisle)
    expect(aisles).toEqual(['warzywa', 'nabial', 'przyprawy'])
  })
})

describe('formatowanie ilości', () => {
  it('zamienia duże ilości na kg i l', () => {
    expect(formatAmount(1750, 'ml')).toBe('1,75 l')
    expect(formatAmount(1000, 'g')).toBe('1 kg')
    expect(formatAmount(1266.67, 'g')).toBe('1,3 kg')
  })

  it('zaokrągla przeliczone porcje do życiowych ilości', () => {
    expect(formatAmount(666.67, 'g')).toBe('670 g')
    expect(formatAmount(283.3, 'ml')).toBe('290 ml')
    expect(formatAmount(42, 'g')).toBe('45 g')
    expect(formatAmount(3, 'g')).toBe('3 g')
    expect(formatAmount(1.33, 'łyżka')).toBe('1,5 łyżki')
    expect(formatAmount(4.5, 'łyżka')).toBe('4,5 łyżki')
  })

  it('w trybie dokładnym pokazuje wpisaną wartość', () => {
    expect(formatAmount(1.5, 'szt.', true)).toBe('1,5 szt.')
    expect(formatAmount(0.75, 'l', true)).toBe('0,75 l')
  })

  it('zaokrągla sztuki w górę', () => {
    expect(formatAmount(1.5, 'szt.')).toBe('2 szt.')
    expect(formatAmount(2.0000001, 'szt.')).toBe('2 szt.')
  })

  it('odmienia jednostki', () => {
    expect(unitLabel(1, 'łyżka')).toBe('łyżka')
    expect(unitLabel(3, 'łyżka')).toBe('łyżki')
    expect(unitLabel(5, 'ząbek')).toBe('ząbków')
    expect(unitLabel(12, 'kromka')).toBe('kromek')
    expect(unitLabel(22, 'kromka')).toBe('kromki')
    expect(formatAmount(1.5, 'łyżka')).toBe('1,5 łyżki')
  })

  it('łączy różne jednostki tego samego produktu', () => {
    expect(
      formatQuantities([
        { amount: 150, unit: 'g' },
        { amount: 3, unit: 'łyżka' },
      ]),
    ).toBe('150 g + 3 łyżki')
    expect(formatAmount(0, 'g')).toBe('')
  })

  it('czyta liczby z przecinkiem i kropką', () => {
    expect(parseAmount('1,5')).toBe(1.5)
    expect(parseAmount('2.25')).toBe(2.25)
    expect(parseAmount('')).toBe(0)
    expect(parseAmount('abc')).toBeNaN()
    expect(parseAmount('-1')).toBeNaN()
  })
})

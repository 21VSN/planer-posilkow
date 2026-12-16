import type { Aisle, MealType, Unit } from './types'

export const MEALS: { id: MealType; label: string }[] = [
  { id: 'sniadanie', label: 'Śniadanie' },
  { id: 'obiad', label: 'Obiad' },
  { id: 'kolacja', label: 'Kolacja' },
]

export const MEAL_LABEL: Record<MealType, string> = {
  sniadanie: 'Śniadanie',
  obiad: 'Obiad',
  kolacja: 'Kolacja',
}

export const UNITS: Unit[] = [
  'g',
  'kg',
  'ml',
  'l',
  'szt.',
  'łyżka',
  'łyżeczka',
  'szklanka',
  'pęczek',
  'ząbek',
  'kromka',
  'opak.',
  'szczypta',
]

/** Kolejność działów odpowiada typowej trasie po sklepie. */
export const AISLES: { id: Aisle; label: string }[] = [
  { id: 'warzywa', label: 'Warzywa i owoce' },
  { id: 'pieczywo', label: 'Pieczywo' },
  { id: 'nabial', label: 'Nabiał i jajka' },
  { id: 'mieso', label: 'Mięso i ryby' },
  { id: 'suche', label: 'Produkty suche' },
  { id: 'konserwy', label: 'Słoiki i puszki' },
  { id: 'przyprawy', label: 'Przyprawy, oleje i dodatki' },
  { id: 'inne', label: 'Inne' },
]

export const AISLE_LABEL = Object.fromEntries(AISLES.map((a) => [a.id, a.label])) as Record<
  Aisle,
  string
>

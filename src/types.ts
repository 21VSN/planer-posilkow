export type MealType = 'sniadanie' | 'obiad' | 'kolacja'

export type Unit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'szt.'
  | 'łyżka'
  | 'łyżeczka'
  | 'szklanka'
  | 'pęczek'
  | 'ząbek'
  | 'kromka'
  | 'opak.'
  | 'szczypta'

export type Aisle =
  | 'warzywa'
  | 'pieczywo'
  | 'nabial'
  | 'mieso'
  | 'suche'
  | 'konserwy'
  | 'przyprawy'
  | 'inne'

export interface Ingredient {
  id: string
  name: string
  /** 0 oznacza „do smaku” – składnik trafia na listę bez ilości. */
  amount: number
  unit: Unit
  aisle: Aisle
}

export interface Recipe {
  id: string
  name: string
  mealTypes: MealType[]
  servings: number
  minutes: number
  ingredients: Ingredient[]
  steps: string
}

export interface PlannedMeal {
  recipeId: string
  servings: number
}

export type DayPlan = Partial<Record<MealType, PlannedMeal>>

/** Klucz: data w formacie RRRR-MM-DD. */
export type Plan = Record<string, DayPlan>

export interface ExtraItem {
  id: string
  name: string
}

export interface Quantity {
  amount: number
  unit: Unit
}

export interface ShoppingItem {
  /** Nazwa produktu małymi literami – stała między przeliczeniami listy. */
  key: string
  name: string
  /** Ilości w różnych jednostkach, np. 150 g + 3 łyżki jogurtu. */
  quantities: Quantity[]
  aisle: Aisle
  sources: string[]
}

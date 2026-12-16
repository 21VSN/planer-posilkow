import { useState } from 'react'
import { MEAL_LABEL } from '../constants'
import { fold } from '../lib/storage'
import type { MealType, Recipe } from '../types'
import { Icon } from './Icon'
import { MealBadges } from './MealBadges'
import { Modal } from './Modal'

interface Props {
  recipes: Recipe[]
  meal: MealType
  dayLabel: string
  currentId?: string
  onPick: (recipeId: string) => void
  onClose: () => void
}

export function RecipePicker({ recipes, meal, dayLabel, currentId, onPick, onClose }: Props) {
  const [query, setQuery] = useState('')
  const matchingMeal = recipes.filter((r) => r.mealTypes.includes(meal))
  const [showAll, setShowAll] = useState(matchingMeal.length === 0)

  const q = fold(query)
  const list = (showAll ? recipes : matchingMeal)
    .filter((r) => !q || fold(r.name).includes(q))
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'))

  return (
    <Modal title={`${MEAL_LABEL[meal]} · ${dayLabel}`} onClose={onClose}>
      <div className="picker-tools">
        <label className="search">
          <Icon name="search" />
          <input
            autoFocus
            type="search"
            placeholder="Szukaj przepisu…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          Pokaż wszystkie przepisy
        </label>
      </div>
      {list.length === 0 ? (
        <p className="muted empty-small">
          {recipes.length === 0
            ? 'Nie masz jeszcze żadnych przepisów. Dodaj je w zakładce „Przepisy”.'
            : 'Nic nie pasuje. Spróbuj innej nazwy albo zaznacz „Pokaż wszystkie przepisy”.'}
        </p>
      ) : (
        <ul className="picker-list">
          {list.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className={r.id === currentId ? 'picker-item is-current' : 'picker-item'}
                onClick={() => onPick(r.id)}
              >
                <span className="picker-name">{r.name}</span>
                <span className="picker-meta">
                  <span className="meta">
                    <Icon name="clock" size={14} /> {r.minutes} min
                  </span>
                  <MealBadges types={r.mealTypes} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

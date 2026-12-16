import { useState } from 'react'
import { MEALS } from '../constants'
import { fold } from '../lib/storage'
import type { MealType, Recipe } from '../types'
import { Icon } from './Icon'
import { MealBadges } from './MealBadges'

interface Props {
  recipes: Recipe[]
  onOpen: (id: string) => void
  onCreate: () => void
  onEdit: (recipe: Recipe) => void
  onDelete: (recipe: Recipe) => void
}

export function RecipesView({ recipes, onOpen, onCreate, onEdit, onDelete }: Props) {
  const [query, setQuery] = useState('')
  const [meal, setMeal] = useState<MealType | 'all'>('all')

  const q = fold(query)
  const list = recipes
    .filter((r) => meal === 'all' || r.mealTypes.includes(meal))
    .filter(
      (r) => !q || fold(r.name).includes(q) || r.ingredients.some((i) => fold(i.name).includes(q)),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'))

  return (
    <section className="view">
      <div className="toolbar">
        <label className="search search--grow">
          <Icon name="search" />
          <input
            type="search"
            placeholder="Szukaj po nazwie lub składniku…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="chips" role="group" aria-label="Filtr posiłku">
          {[{ id: 'all' as const, label: 'Wszystkie' }, ...MEALS].map((m) => (
            <button
              key={m.id}
              type="button"
              className={meal === m.id ? 'chip is-active' : 'chip'}
              aria-pressed={meal === m.id}
              onClick={() => setMeal(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn--primary" onClick={onCreate}>
          <Icon name="plus" /> Nowy przepis
        </button>
      </div>

      {list.length === 0 ? (
        <div className="empty">
          <Icon name="book" size={32} />
          <p>{recipes.length === 0 ? 'Brak przepisów. Dodaj pierwszy!' : 'Żaden przepis nie pasuje do wyszukiwania.'}</p>
        </div>
      ) : (
        <ul className="recipe-grid">
          {list.map((r) => (
            <li key={r.id} className="recipe-card">
              <button type="button" className="recipe-card-main" onClick={() => onOpen(r.id)}>
                <MealBadges types={r.mealTypes} />
                <h3>{r.name}</h3>
                <span className="recipe-card-meta">
                  <span className="meta">
                    <Icon name="clock" size={14} /> {r.minutes} min
                  </span>
                  <span className="meta">
                    <Icon name="user" size={14} /> {r.servings} porc.
                  </span>
                  <span className="meta">{r.ingredients.length} składn.</span>
                </span>
              </button>
              <div className="recipe-card-actions">
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => onEdit(r)} aria-label={`Edytuj: ${r.name}`} title="Edytuj">
                  <Icon name="edit" size={15} />
                </button>
                <button type="button" className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => onDelete(r)} aria-label={`Usuń: ${r.name}`} title="Usuń">
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

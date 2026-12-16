import { useState } from 'react'
import { formatAmount } from '../lib/shopping'
import type { Recipe } from '../types'
import { Icon } from './Icon'
import { MealBadges } from './MealBadges'
import { Modal } from './Modal'

interface Props {
  recipe: Recipe
  onEdit: () => void
  onClose: () => void
}

export function RecipeDetails({ recipe, onEdit, onClose }: Props) {
  const [servings, setServings] = useState(recipe.servings)
  const scale = servings / (recipe.servings || 1)
  const steps = recipe.steps
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)

  return (
    <Modal
      title={recipe.name}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Zamknij
          </button>
          <button type="button" className="btn btn--primary" onClick={onEdit}>
            <Icon name="edit" /> Edytuj
          </button>
        </>
      }
    >
      <div className="details-meta">
        <MealBadges types={recipe.mealTypes} />
        <span className="meta">
          <Icon name="clock" size={14} /> {recipe.minutes} min
        </span>
        <span className="stepper">
          <button type="button" aria-label="Mniej porcji" onClick={() => setServings((s) => Math.max(1, s - 1))} disabled={servings <= 1}>
            <Icon name="minus" size={14} />
          </button>
          <span className="stepper-value">
            <Icon name="user" size={13} /> {servings} porc.
          </span>
          <button type="button" aria-label="Więcej porcji" onClick={() => setServings((s) => Math.min(20, s + 1))}>
            <Icon name="plus" size={14} />
          </button>
        </span>
      </div>

      <h3 className="section-title">Składniki</h3>
      <ul className="ingredients">
        {recipe.ingredients.map((ing) => (
          <li key={ing.id}>
            <span>{ing.name}</span>
            <span className="muted">{formatAmount(ing.amount * scale, ing.unit, scale === 1) || 'do smaku'}</span>
          </li>
        ))}
      </ul>

      {steps.length > 0 && (
        <>
          <h3 className="section-title">Przygotowanie</h3>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </>
      )}
    </Modal>
  )
}

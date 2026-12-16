import { MEAL_LABEL, MEALS } from '../constants'
import type { MealType } from '../types'

export function MealBadges({ types }: { types: MealType[] }) {
  return (
    <span className="badges">
      {MEALS.filter((m) => types.includes(m.id)).map((m) => (
        <span key={m.id} className={`badge badge--${m.id}`}>
          {MEAL_LABEL[m.id]}
        </span>
      ))}
    </span>
  )
}

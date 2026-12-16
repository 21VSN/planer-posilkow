import { useState } from 'react'
import { MEALS } from '../constants'
import { formatShortDate, formatWeekday, toKey, weekDays } from '../lib/dates'
import type { MealType, Plan, PlannedMeal, Recipe } from '../types'
import { Icon } from './Icon'
import { RecipePicker } from './RecipePicker'
import { WeekNav } from './WeekNav'

interface Props {
  recipes: Recipe[]
  plan: Plan
  setPlan: (update: (prev: Plan) => Plan) => void
  weekStart: Date
  today: Date
  setWeekStart: (d: Date) => void
  householdSize: number
  setHouseholdSize: (n: number) => void
  onOpenRecipe: (id: string) => void
  onGoToShopping: () => void
}

interface Slot {
  dateKey: string
  meal: MealType
  dayLabel: string
}

export function PlannerView({
  recipes,
  plan,
  setPlan,
  weekStart,
  today,
  setWeekStart,
  householdSize,
  setHouseholdSize,
  onOpenRecipe,
  onGoToShopping,
}: Props) {
  const [picking, setPicking] = useState<Slot | null>(null)
  const byId = new Map(recipes.map((r) => [r.id, r]))
  const days = weekDays(weekStart)
  const dayKeys = days.map(toKey)
  const todayKey = toKey(today)

  const plannedCount = dayKeys.reduce(
    (sum, k) => sum + MEALS.filter((m) => byId.has(plan[k]?.[m.id]?.recipeId ?? '')).length,
    0,
  )
  const totalSlots = dayKeys.length * MEALS.length

  function setMeal(dateKey: string, meal: MealType, value: PlannedMeal | undefined) {
    setPlan((prev) => {
      const day = { ...prev[dateKey] }
      if (value) day[meal] = value
      else delete day[meal]
      const next = { ...prev }
      if (Object.keys(day).length > 0) next[dateKey] = day
      else delete next[dateKey]
      return next
    })
  }

  function fillEmpty() {
    setPlan((prev) => {
      const next = { ...prev }
      const used = new Set<string>()
      for (const k of dayKeys) for (const m of MEALS) {
        const id = next[k]?.[m.id]?.recipeId
        if (id) used.add(id)
      }
      for (const k of dayKeys) {
        for (const m of MEALS) {
          if (byId.has(next[k]?.[m.id]?.recipeId ?? '')) continue
          const candidates = recipes.filter((r) => r.mealTypes.includes(m.id))
          if (candidates.length === 0) continue
          const fresh = candidates.filter((r) => !used.has(r.id))
          const pool = fresh.length > 0 ? fresh : candidates
          const pick = pool[Math.floor(Math.random() * pool.length)]
          used.add(pick.id)
          next[k] = { ...next[k], [m.id]: { recipeId: pick.id, servings: householdSize } }
        }
      }
      return next
    })
  }

  function clearWeek() {
    if (!window.confirm('Usunąć wszystkie posiłki zaplanowane w tym tygodniu?')) return
    setPlan((prev) => {
      const next = { ...prev }
      for (const k of dayKeys) delete next[k]
      return next
    })
  }

  return (
    <section className="view">
      <div className="toolbar">
        <WeekNav weekStart={weekStart} today={today} onChange={setWeekStart} />
        <div className="toolbar-actions">
          <div className="household" title="Liczba porcji dla nowo dodanych posiłków">
            <Icon name="user" />
            <span>Osób:</span>
            <Stepper value={householdSize} onChange={setHouseholdSize} label="osób w domu" />
          </div>
          <button type="button" className="btn" onClick={fillEmpty} disabled={recipes.length === 0}>
            <Icon name="shuffle" /> Losuj puste
          </button>
          <button type="button" className="btn btn--ghost" onClick={clearWeek} disabled={plannedCount === 0}>
            <Icon name="trash" /> Wyczyść
          </button>
        </div>
      </div>

      <div className="progress-row">
        <div className="progress" aria-hidden="true">
          <div className="progress-bar" style={{ width: `${(plannedCount / totalSlots) * 100}%` }} />
        </div>
        <span className="muted">
          Zaplanowano {plannedCount} z {totalSlots} posiłków
        </span>
        {plannedCount > 0 && (
          <button type="button" className="link-btn" onClick={onGoToShopping}>
            Zobacz listę zakupów →
          </button>
        )}
      </div>

      <div className="planner">
        <div className="planner-head" aria-hidden="true">
          <span />
          {MEALS.map((m) => (
            <span key={m.id} className={`planner-meal-head meal-${m.id}`}>
              {m.label}
            </span>
          ))}
        </div>
        {days.map((d, i) => {
          const dateKey = dayKeys[i]
          const dayLabel = `${formatWeekday(d)}, ${formatShortDate(d)}`
          return (
            <div key={dateKey} className={dateKey === todayKey ? 'day is-today' : 'day'}>
              <div className="day-label">
                <strong>{formatWeekday(d)}</strong>
                <span className="muted">{formatShortDate(d)}</span>
                {dateKey === todayKey && <span className="today-pill">dziś</span>}
              </div>
              {MEALS.map((m) => {
                const planned = plan[dateKey]?.[m.id]
                const recipe = planned ? byId.get(planned.recipeId) : undefined
                return (
                  <div key={m.id} className={`slot meal-${m.id}`}>
                    <span className="slot-meal">{m.label}</span>
                    {planned && recipe ? (
                      <div className="slot-filled">
                        <button type="button" className="slot-title" onClick={() => onOpenRecipe(recipe.id)}>
                          {recipe.name}
                        </button>
                        <div className="slot-meta">
                          <span className="meta">
                            <Icon name="clock" size={14} /> {recipe.minutes} min
                          </span>
                          <Stepper
                            small
                            value={planned.servings}
                            label="porcji"
                            onChange={(servings) => setMeal(dateKey, m.id, { ...planned, servings })}
                          />
                          <span className="slot-actions">
                            <button
                              type="button"
                              className="icon-btn icon-btn--sm"
                              aria-label="Zmień przepis"
                              title="Zmień przepis"
                              onClick={() => setPicking({ dateKey, meal: m.id, dayLabel })}
                            >
                              <Icon name="swap" size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--sm"
                              aria-label="Usuń z planu"
                              title="Usuń z planu"
                              onClick={() => setMeal(dateKey, m.id, undefined)}
                            >
                              <Icon name="x" size={15} />
                            </button>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="slot-empty"
                        onClick={() => setPicking({ dateKey, meal: m.id, dayLabel })}
                      >
                        <Icon name="plus" size={16} /> Dodaj
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      {picking && (
        <RecipePicker
          recipes={recipes}
          meal={picking.meal}
          dayLabel={picking.dayLabel}
          currentId={plan[picking.dateKey]?.[picking.meal]?.recipeId}
          onClose={() => setPicking(null)}
          onPick={(recipeId) => {
            const current = plan[picking.dateKey]?.[picking.meal]
            setMeal(picking.dateKey, picking.meal, {
              recipeId,
              servings: current?.servings ?? householdSize,
            })
            setPicking(null)
          }}
        />
      )}
    </section>
  )
}

function Stepper({
  value,
  onChange,
  label,
  small,
}: {
  value: number
  onChange: (n: number) => void
  label: string
  small?: boolean
}) {
  return (
    <span className={small ? 'stepper stepper--sm' : 'stepper'}>
      <button
        type="button"
        aria-label={`Mniej ${label}`}
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
      >
        <Icon name="minus" size={14} />
      </button>
      <span className="stepper-value" aria-live="polite" title={`Liczba ${label}`}>
        {small && <Icon name="user" size={13} />}
        {value}
      </span>
      <button type="button" aria-label={`Więcej ${label}`} onClick={() => onChange(Math.min(20, value + 1))}>
        <Icon name="plus" size={14} />
      </button>
    </span>
  )
}

import { useState, type FormEvent } from 'react'
import { AISLES, MEALS, UNITS } from '../constants'
import { guessAisle } from '../lib/aisles'
import { parseAmount } from '../lib/shopping'
import { newId } from '../lib/storage'
import type { Aisle, MealType, Recipe, Unit } from '../types'
import { Icon } from './Icon'
import { Modal } from './Modal'

interface DraftIngredient {
  id: string
  name: string
  amount: string
  unit: Unit
  aisle: Aisle
  /** Dział podpowiadany z nazwy, dopóki użytkownik nie wybierze go ręcznie. */
  autoAisle: boolean
}

interface Props {
  recipe?: Recipe
  onSave: (recipe: Recipe) => void
  onClose: () => void
}

const amountFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 3, useGrouping: false })

function emptyRow(): DraftIngredient {
  return { id: newId(), name: '', amount: '', unit: 'g', aisle: 'inne', autoAisle: true }
}

export function RecipeEditor({ recipe, onSave, onClose }: Props) {
  const [name, setName] = useState(recipe?.name ?? '')
  const [mealTypes, setMealTypes] = useState<MealType[]>(recipe?.mealTypes ?? ['obiad'])
  const [servings, setServings] = useState(String(recipe?.servings ?? 2))
  const [minutes, setMinutes] = useState(String(recipe?.minutes ?? 30))
  const [steps, setSteps] = useState(recipe?.steps ?? '')
  const [rows, setRows] = useState<DraftIngredient[]>(() =>
    recipe && recipe.ingredients.length > 0
      ? recipe.ingredients.map((i) => ({
          id: i.id,
          name: i.name,
          amount: i.amount > 0 ? amountFormat.format(i.amount) : '',
          unit: i.unit,
          aisle: i.aisle,
          autoAisle: false,
        }))
      : [emptyRow(), emptyRow(), emptyRow()],
  )
  const [errors, setErrors] = useState<string[]>([])

  function updateRow(id: string, patch: Partial<DraftIngredient>) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r
        const next = { ...r, ...patch }
        if (patch.name !== undefined && next.autoAisle) next.aisle = guessAisle(next.name)
        return next
      }),
    )
  }

  function toggleMeal(m: MealType) {
    setMealTypes((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const problems: string[] = []
    const filled = rows.filter((r) => r.name.trim())
    const servingsN = Number(servings)
    const minutesN = Number(minutes)

    if (!name.trim()) problems.push('Podaj nazwę przepisu.')
    if (mealTypes.length === 0) problems.push('Zaznacz przynajmniej jeden rodzaj posiłku.')
    if (!Number.isInteger(servingsN) || servingsN < 1) problems.push('Liczba porcji musi być liczbą całkowitą od 1.')
    if (!Number.isFinite(minutesN) || minutesN < 0) problems.push('Czas przygotowania musi być liczbą minut.')
    if (filled.length === 0) problems.push('Dodaj przynajmniej jeden składnik.')
    const badAmounts = filled.filter((r) => Number.isNaN(parseAmount(r.amount)))
    if (badAmounts.length > 0)
      problems.push(`Niepoprawna ilość: ${badAmounts.map((r) => r.name.trim()).join(', ')}. Wpisz liczbę, np. 1,5.`)

    setErrors(problems)
    if (problems.length > 0) return

    onSave({
      id: recipe?.id ?? newId(),
      name: name.trim(),
      mealTypes: MEALS.map((m) => m.id).filter((m) => mealTypes.includes(m)),
      servings: servingsN,
      minutes: Math.round(minutesN),
      steps: steps.trim(),
      ingredients: filled.map((r) => ({
        id: r.id,
        name: r.name.trim(),
        amount: parseAmount(r.amount),
        unit: r.unit,
        aisle: r.aisle,
      })),
    })
  }

  return (
    <Modal
      wide
      title={recipe ? 'Edytuj przepis' : 'Nowy przepis'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Anuluj
          </button>
          <button type="submit" form="recipe-form" className="btn btn--primary">
            <Icon name="check" /> Zapisz
          </button>
        </>
      }
    >
      <form id="recipe-form" className="form" onSubmit={submit} noValidate>
        {errors.length > 0 && (
          <div className="form-errors" role="alert">
            {errors.map((e) => (
              <p key={e}>{e}</p>
            ))}
          </div>
        )}

        <label className="field">
          <span>Nazwa</span>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="np. Leczo z cukinią" />
        </label>

        <div className="field-row">
          <fieldset className="field">
            <legend>Posiłek</legend>
            <div className="chips">
              {MEALS.map((m) => (
                <label key={m.id} className={mealTypes.includes(m.id) ? 'chip is-active' : 'chip'}>
                  <input type="checkbox" className="visually-hidden" checked={mealTypes.includes(m.id)} onChange={() => toggleMeal(m.id)} />
                  {m.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field field--narrow">
            <span>Porcje</span>
            <input inputMode="numeric" value={servings} onChange={(e) => setServings(e.target.value)} />
          </label>
          <label className="field field--narrow">
            <span>Czas (min)</span>
            <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </label>
        </div>

        <fieldset className="field">
          <legend>Składniki</legend>
          <p className="hint">Ilość możesz zostawić pustą dla składników „do smaku”. Dział sklepu podpowiada się sam z nazwy.</p>
          <div className="ing-table">
            <div className="ing-head" aria-hidden="true">
              <span>Nazwa</span>
              <span>Ilość</span>
              <span>Jednostka</span>
              <span>Dział</span>
              <span />
            </div>
            {rows.map((r, i) => (
              <div key={r.id} className="ing-row">
                <input
                  aria-label={`Składnik ${i + 1}: nazwa`}
                  value={r.name}
                  placeholder="np. cebula"
                  onChange={(e) => updateRow(r.id, { name: e.target.value })}
                />
                <input
                  aria-label={`Składnik ${i + 1}: ilość`}
                  inputMode="decimal"
                  value={r.amount}
                  placeholder="0"
                  onChange={(e) => updateRow(r.id, { amount: e.target.value })}
                />
                <select
                  aria-label={`Składnik ${i + 1}: jednostka`}
                  value={r.unit}
                  onChange={(e) => updateRow(r.id, { unit: e.target.value as Unit })}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={`Składnik ${i + 1}: dział sklepu`}
                  value={r.aisle}
                  onChange={(e) => updateRow(r.id, { aisle: e.target.value as Aisle, autoAisle: false })}
                >
                  {AISLES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="icon-btn icon-btn--sm"
                  aria-label={`Usuń składnik ${i + 1}`}
                  onClick={() => setRows((prev) => (prev.length > 1 ? prev.filter((x) => x.id !== r.id) : [emptyRow()]))}
                >
                  <Icon name="x" size={15} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRows((prev) => [...prev, emptyRow()])}>
            <Icon name="plus" /> Dodaj składnik
          </button>
        </fieldset>

        <label className="field">
          <span>Przygotowanie</span>
          <textarea
            rows={5}
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            placeholder="Każdy krok w osobnej linii"
          />
        </label>
      </form>
    </Modal>
  )
}

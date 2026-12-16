import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import './App.css'
import { Icon, type IconName } from './components/Icon'
import { PlannerView } from './components/PlannerView'
import { RecipeDetails } from './components/RecipeDetails'
import { RecipeEditor } from './components/RecipeEditor'
import { RecipesView } from './components/RecipesView'
import { ShoppingView } from './components/ShoppingView'
import { SAMPLE_RECIPES } from './data/sampleRecipes'
import { startOfWeek, toKey, weekDays } from './lib/dates'
import { plural } from './lib/plural'
import { buildShoppingList } from './lib/shopping'
import { useLocalStorage } from './lib/storage'
import { useToday } from './lib/useToday'
import type { ExtraItem, Plan, Recipe } from './types'

type Tab = 'plan' | 'recipes' | 'shopping'

type Dialog = { kind: 'details'; id: string } | { kind: 'edit'; recipe?: Recipe } | null

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'plan', label: 'Plan tygodnia', icon: 'calendar' },
  { id: 'recipes', label: 'Przepisy', icon: 'book' },
  { id: 'shopping', label: 'Lista zakupów', icon: 'cart' },
]

interface Backup {
  app: 'co-na-obiad'
  version: 1
  recipes: Recipe[]
  plan: Plan
  checked: Record<string, string[]>
  extras: Record<string, ExtraItem[]>
  householdSize: number
}

export default function App() {
  const [tab, setTab] = useState<Tab>('plan')
  const [dialog, setDialog] = useState<Dialog>(null)
  const today = useToday()
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today))

  const [recipes, setRecipes] = useLocalStorage<Recipe[]>('recipes', SAMPLE_RECIPES)
  const [plan, setPlan] = useLocalStorage<Plan>('plan', {})
  const [checked, setChecked] = useLocalStorage<Record<string, string[]>>('checked', {})
  const [extras, setExtras] = useLocalStorage<Record<string, ExtraItem[]>>('extras', {})
  const [householdSize, setHouseholdSize] = useLocalStorage('householdSize', 2)

  const importRef = useRef<HTMLInputElement>(null)

  const week = toKey(weekStart)
  const shoppingItems = useMemo(
    () => buildShoppingList(plan, recipes, weekDays(weekStart).map(toKey)),
    [plan, recipes, weekStart],
  )
  const remaining = useMemo(() => {
    const done = new Set(checked[week] ?? [])
    const extraKeys = (extras[week] ?? []).map((e) => `extra:${e.id}`)
    return [...shoppingItems.map((i) => i.key), ...extraKeys].filter((k) => !done.has(k)).length
  }, [shoppingItems, checked, extras, week])

  function saveRecipe(recipe: Recipe) {
    setRecipes((prev) =>
      prev.some((r) => r.id === recipe.id) ? prev.map((r) => (r.id === recipe.id ? recipe : r)) : [...prev, recipe],
    )
    setDialog({ kind: 'details', id: recipe.id })
  }

  function deleteRecipe(recipe: Recipe) {
    const uses = Object.values(plan).reduce(
      (n, day) => n + Object.values(day).filter((m) => m?.recipeId === recipe.id).length,
      0,
    )
    const msg =
      uses > 0
        ? `Usunąć „${recipe.name}”? Przepis zniknie też z planu (${uses} ${plural(uses, ['posiłek', 'posiłki', 'posiłków'])}).`
        : `Usunąć „${recipe.name}”?`
    if (!window.confirm(msg)) return
    setRecipes((prev) => prev.filter((r) => r.id !== recipe.id))
    if (uses > 0) {
      setPlan((prev) => {
        const next: Plan = {}
        for (const [date, day] of Object.entries(prev)) {
          const kept = Object.fromEntries(Object.entries(day).filter(([, m]) => m?.recipeId !== recipe.id))
          if (Object.keys(kept).length > 0) next[date] = kept
        }
        return next
      })
    }
  }

  function exportData() {
    const backup: Backup = { app: 'co-na-obiad', version: 1, recipes, plan, checked, extras, householdSize }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `co-na-obiad-${toKey(new Date())}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function importData(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text()) as Partial<Backup>
      if (data.app !== 'co-na-obiad' || !Array.isArray(data.recipes)) throw new Error('format')
      if (!window.confirm('Zastąpić obecne przepisy i plan danymi z pliku?')) return
      setRecipes(data.recipes)
      setPlan(data.plan ?? {})
      setChecked(data.checked ?? {})
      setExtras(data.extras ?? {})
      setHouseholdSize(data.householdSize ?? 2)
    } catch {
      window.alert('To nie jest plik kopii zapasowej z „Co na obiad?”.')
    }
  }

  const detailsRecipe = dialog?.kind === 'details' ? recipes.find((r) => r.id === dialog.id) : undefined

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28">
              <circle cx="16" cy="16" r="14" fill="var(--accent)" />
              <circle cx="16" cy="16" r="9" fill="var(--surface)" />
              <circle cx="16" cy="16" r="5" fill="var(--primary)" opacity=".25" />
            </svg>
          </span>
          <div>
            <h1>Co na obiad?</h1>
            <p className="tagline">Planer posiłków i lista zakupów</p>
          </div>
        </div>
        <div className="backup">
          <button type="button" className="btn btn--ghost btn--sm" onClick={exportData} title="Pobierz kopię danych jako plik JSON">
            <Icon name="download" /> Eksport
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => importRef.current?.click()} title="Wczytaj kopię danych z pliku JSON">
            <Icon name="upload" /> Import
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={importData} />
        </div>
      </header>

      <nav className="tabs" role="tablist" aria-label="Sekcje">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? 'tab is-active' : 'tab'}
            onClick={() => setTab(t.id)}
          >
            <Icon name={t.icon} />
            <span>{t.label}</span>
            {t.id === 'shopping' && remaining > 0 && <span className="tab-count">{remaining}</span>}
          </button>
        ))}
      </nav>

      <main>
        {tab === 'plan' && (
          <PlannerView
            recipes={recipes}
            plan={plan}
            setPlan={setPlan}
            weekStart={weekStart}
            today={today}
            setWeekStart={setWeekStart}
            householdSize={householdSize}
            setHouseholdSize={setHouseholdSize}
            onOpenRecipe={(id) => setDialog({ kind: 'details', id })}
            onGoToShopping={() => setTab('shopping')}
          />
        )}
        {tab === 'recipes' && (
          <RecipesView
            recipes={recipes}
            onOpen={(id) => setDialog({ kind: 'details', id })}
            onCreate={() => setDialog({ kind: 'edit' })}
            onEdit={(recipe) => setDialog({ kind: 'edit', recipe })}
            onDelete={deleteRecipe}
          />
        )}
        {tab === 'shopping' && (
          <ShoppingView
            items={shoppingItems}
            weekStart={weekStart}
            today={today}
            setWeekStart={setWeekStart}
            checked={checked}
            setChecked={setChecked}
            extras={extras}
            setExtras={setExtras}
            onGoToPlanner={() => setTab('plan')}
          />
        )}
      </main>

      {detailsRecipe && (
        <RecipeDetails
          key={detailsRecipe.id}
          recipe={detailsRecipe}
          onClose={() => setDialog(null)}
          onEdit={() => setDialog({ kind: 'edit', recipe: detailsRecipe })}
        />
      )}
      {dialog?.kind === 'edit' && (
        <RecipeEditor recipe={dialog.recipe} onClose={() => setDialog(null)} onSave={saveRecipe} />
      )}
    </div>
  )
}

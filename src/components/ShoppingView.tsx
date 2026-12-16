import { useState, type FormEvent } from 'react'
import { AISLE_LABEL, AISLES } from '../constants'
import { toKey } from '../lib/dates'
import { formatQuantities } from '../lib/shopping'
import { newId } from '../lib/storage'
import type { ExtraItem, ShoppingItem } from '../types'
import { Icon } from './Icon'
import { WeekNav } from './WeekNav'

interface Props {
  items: ShoppingItem[]
  weekStart: Date
  today: Date
  setWeekStart: (d: Date) => void
  checked: Record<string, string[]>
  setChecked: (update: (prev: Record<string, string[]>) => Record<string, string[]>) => void
  extras: Record<string, ExtraItem[]>
  setExtras: (update: (prev: Record<string, ExtraItem[]>) => Record<string, ExtraItem[]>) => void
  onGoToPlanner: () => void
}

const extraKey = (id: string) => `extra:${id}`

export function ShoppingView({
  items,
  weekStart,
  today,
  setWeekStart,
  checked,
  setChecked,
  extras,
  setExtras,
  onGoToPlanner,
}: Props) {
  const [hideDone, setHideDone] = useState(false)
  const [newItem, setNewItem] = useState('')
  const [copied, setCopied] = useState(false)

  const week = toKey(weekStart)
  const done = new Set(checked[week] ?? [])
  const extraItems = extras[week] ?? []
  const allKeys = [...items.map((i) => i.key), ...extraItems.map((e) => extraKey(e.id))]
  const doneCount = allKeys.filter((k) => done.has(k)).length

  const groups = AISLES.map((a) => ({
    ...a,
    items: items.filter((i) => i.aisle === a.id && !(hideDone && done.has(i.key))),
  })).filter((g) => g.items.length > 0)
  const visibleExtras = extraItems.filter((e) => !(hideDone && done.has(extraKey(e.id))))

  function toggle(key: string) {
    setChecked((prev) => {
      const set = new Set(prev[week] ?? [])
      if (set.has(key)) set.delete(key)
      else set.add(key)
      return { ...prev, [week]: [...set] }
    })
  }

  function addExtra(e: FormEvent) {
    e.preventDefault()
    const name = newItem.trim()
    if (!name) return
    setExtras((prev) => ({ ...prev, [week]: [...(prev[week] ?? []), { id: newId(), name }] }))
    setNewItem('')
  }

  function removeExtra(id: string) {
    setExtras((prev) => ({ ...prev, [week]: (prev[week] ?? []).filter((x) => x.id !== id) }))
    setChecked((prev) => ({ ...prev, [week]: (prev[week] ?? []).filter((k) => k !== extraKey(id)) }))
  }

  async function copyList() {
    const lines: string[] = []
    for (const a of AISLES) {
      const left = items.filter((i) => i.aisle === a.id && !done.has(i.key))
      if (left.length === 0) continue
      lines.push(`${AISLE_LABEL[a.id]}:`)
      for (const i of left) {
        const q = formatQuantities(i.quantities)
        lines.push(`- ${i.name}${q ? ` – ${q}` : ''}`)
      }
      lines.push('')
    }
    const leftExtras = extraItems.filter((e) => !done.has(extraKey(e.id)))
    if (leftExtras.length > 0) {
      lines.push('Dodatkowe:')
      for (const e of leftExtras) lines.push(`- ${e.name}`)
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n').trim())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.alert('Nie udało się skopiować – przeglądarka zablokowała dostęp do schowka.')
    }
  }

  return (
    <section className="view">
      <div className="toolbar">
        <WeekNav weekStart={weekStart} today={today} onChange={setWeekStart} />
        <div className="toolbar-actions">
          <label className="check">
            <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />
            Ukryj kupione
          </label>
          <button type="button" className="btn" onClick={copyList} disabled={allKeys.length === doneCount}>
            <Icon name={copied ? 'check' : 'copy'} /> {copied ? 'Skopiowano' : 'Kopiuj listę'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setChecked((prev) => ({ ...prev, [week]: [] }))}
            disabled={doneCount === 0}
          >
            Odznacz wszystko
          </button>
        </div>
      </div>

      {allKeys.length > 0 && (
        <div className="progress-row">
          <div className="progress" aria-hidden="true">
            <div className="progress-bar" style={{ width: `${(doneCount / allKeys.length) * 100}%` }} />
          </div>
          <span className="muted">
            Kupione {doneCount} z {allKeys.length}
          </span>
        </div>
      )}

      {items.length === 0 && (
        <div className="empty">
          <Icon name="cart" size={32} />
          <p>W tym tygodniu nie ma jeszcze zaplanowanych posiłków, więc lista jest pusta.</p>
          <button type="button" className="btn btn--primary" onClick={onGoToPlanner}>
            <Icon name="calendar" /> Zaplanuj tydzień
          </button>
        </div>
      )}

      <div className="shopping">
        {groups.map((g) => (
          <section key={g.id} className="aisle">
            <h3 className="aisle-title">{g.label}</h3>
            <ul className="shop-list">
              {g.items.map((i) => (
                <li key={i.key} className={done.has(i.key) ? 'shop-item is-done' : 'shop-item'}>
                  <label>
                    <input type="checkbox" checked={done.has(i.key)} onChange={() => toggle(i.key)} />
                    <span className="shop-text">
                      <span className="shop-name">{i.name}</span>
                      <span className="shop-sources">{i.sources.join(', ')}</span>
                    </span>
                    <span className="shop-qty">{formatQuantities(i.quantities) || 'do smaku'}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="aisle">
          <h3 className="aisle-title">Dodatkowe produkty</h3>
          {visibleExtras.length > 0 && (
            <ul className="shop-list">
              {visibleExtras.map((e) => {
                const key = extraKey(e.id)
                return (
                  <li key={e.id} className={done.has(key) ? 'shop-item is-done' : 'shop-item'}>
                    <label>
                      <input type="checkbox" checked={done.has(key)} onChange={() => toggle(key)} />
                      <span className="shop-text">
                        <span className="shop-name">{e.name}</span>
                      </span>
                    </label>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm"
                      aria-label={`Usuń: ${e.name}`}
                      onClick={() => removeExtra(e.id)}
                    >
                      <Icon name="x" size={15} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <form className="add-extra" onSubmit={addExtra}>
            <input
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="np. papier do pieczenia, kawa…"
              aria-label="Dodatkowy produkt"
            />
            <button type="submit" className="btn" disabled={!newItem.trim()}>
              <Icon name="plus" /> Dodaj
            </button>
          </form>
        </section>
      </div>
    </section>
  )
}

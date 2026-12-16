import { addDays, formatWeekRange, startOfWeek, toKey } from '../lib/dates'
import { Icon } from './Icon'

interface Props {
  weekStart: Date
  today: Date
  onChange: (weekStart: Date) => void
}

export function WeekNav({ weekStart, today, onChange }: Props) {
  const isCurrent = toKey(weekStart) === toKey(startOfWeek(today))
  return (
    <div className="week-nav">
      <button
        type="button"
        className="icon-btn"
        onClick={() => onChange(addDays(weekStart, -7))}
        aria-label="Poprzedni tydzień"
      >
        <Icon name="left" />
      </button>
      <div className="week-label">
        <strong>{formatWeekRange(weekStart)}</strong>
        {isCurrent ? (
          <span className="week-hint">ten tydzień</span>
        ) : (
          <button type="button" className="link-btn" onClick={() => onChange(startOfWeek(today))}>
            wróć do bieżącego
          </button>
        )}
      </div>
      <button
        type="button"
        className="icon-btn"
        onClick={() => onChange(addDays(weekStart, 7))}
        aria-label="Następny tydzień"
      >
        <Icon name="right" />
      </button>
    </div>
  )
}

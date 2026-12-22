import { useEffect, useState } from 'react'
import { loadCalendar, type Calendar } from '../content/contributions'
import { githubUser } from '../content/projects'

const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

// Renders nothing until the calendar loads, and nothing if it fails: the project list still stands.
export default function ContributionGraph() {
  const [calendar, setCalendar] = useState<Calendar | null>(null)

  useEffect(() => {
    loadCalendar().then(setCalendar, () => setCalendar(null))
  }, [])

  if (!calendar) return null

  return (
    <section className="contrib" aria-label="GitHub activity">
      <p className="contrib__total">
        <a href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer">
          {calendar.total} contributions
        </a>{' '}
        in the last year
      </p>
      <div className="contrib__scroll">
        <div className="contrib__grid" style={{ gridTemplateColumns: `repeat(${calendar.weeks.length}, var(--cell))` }}>
          {calendar.months.map((m) => (
            <span key={`${m.label}-${m.week}`} className="contrib__month" style={{ gridColumn: m.week + 1 }}>
              {m.label}
            </span>
          ))}
          {calendar.weeks.map((week, w) =>
            week.map((day, d) =>
              day ? (
                <span
                  key={day.date}
                  className={`contrib__cell contrib__cell--${day.level}`}
                  style={{ gridColumn: w + 1, gridRow: d + 2 }}
                  title={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${dayFormat.format(new Date(`${day.date}T00:00:00Z`))}`}
                />
              ) : null,
            ),
          )}
        </div>
      </div>
      <p className="contrib__legend muted">
        Less
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`contrib__cell contrib__cell--${l}`} />
        ))}
        More
      </p>
    </section>
  )
}

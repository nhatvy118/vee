// Turns the contribution days from /api/github into the grid GitHub draws on a profile.

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }
export type Calendar = {
  total: number
  weeks: (Day | null)[][]
  months: { label: string; week: number }[]
  streak: { current: number; longest: number }
}

// Days in a row with at least one contribution. Today without one yet does not break the current streak.
export function toStreak(days: Day[]): Calendar['streak'] {
  let longest = 0
  let run = 0
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  let i = days.length - 1
  if (i >= 0 && days[i].count === 0) i--
  let current = 0
  while (i >= 0 && days[i].count > 0) {
    current++
    i--
  }
  return { current, longest }
}

const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

// Splits days into Sunday-first weeks (padding the first week) and marks where each month starts.
export function toCalendar(total: number, days: Day[]): Calendar {
  const pad = days.length ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0
  const cells: (Day | null)[] = [...Array<null>(pad).fill(null), ...days]
  const weeks: (Day | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  const months: Calendar['months'] = []
  weeks.forEach((week, i) => {
    const first = week.find((d) => d && d.date.endsWith('-01')) ?? (i === 0 ? week.find(Boolean) : undefined)
    if (first) months.push({ label: monthName.format(new Date(`${first.date}T00:00:00Z`)), week: i })
  })
  // A partial first month whose label would collide with the next one is dropped, as on GitHub.
  if (months.length > 1 && months[1].week - months[0].week < 3) months.shift()
  return { total, weeks, months, streak: toStreak(days) }
}

import { githubUser } from './projects'

// GitHub's public API has no contribution calendar, so this reads the public profile calendar
// through github-contributions-api.jogruber.de (free, CORS enabled). Only public activity is
// counted unless "Private contributions" is turned on in the GitHub profile settings.

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }
export type Calendar = { total: number; weeks: (Day | null)[][]; months: { label: string; week: number }[] }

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
  return { total, weeks, months }
}

let cache: Promise<Calendar> | undefined

export function loadCalendar(): Promise<Calendar> {
  cache ??= fetch(`https://github-contributions-api.jogruber.de/v4/${githubUser}?y=last`)
    .then((res) => {
      if (!res.ok) throw new Error(`Contributions API responded ${res.status}`)
      return res.json() as Promise<{ total: { lastYear: number }; contributions: Day[] }>
    })
    .then((data) => toCalendar(data.total.lastYear, data.contributions))
    .catch((err) => {
      cache = undefined
      throw err
    })
  return cache
}

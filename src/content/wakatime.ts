import { parseDoc } from './frontmatter'
import { languageColor, type Share } from './github'

// Coding time comes from WakaTime embeddable JSON charts (public share URLs, CORS enabled),
// configured in content/coding/coding.md. An empty field turns its section off.

export type CodingDay = { date: string; seconds: number }
export type Activity = { totalSeconds: number; days: CodingDay[] }

const files = import.meta.glob<string>('/content/coding/coding.md', { query: '?raw', import: 'default', eager: true })
const [path, raw] = Object.entries(files)[0] ?? ['/content/coding/coding.md', '']
const meta = parseDoc(path, raw).meta

export const activityUrl = meta.wakatime_activity ?? ''
export const languagesUrl = meta.wakatime_languages ?? ''

type ActivityJson = { data: { grand_total: { total_seconds: number }; range: { date: string } }[] }
type LanguagesJson = { data: { name: string; percent: number; color?: string }[] }

export function toActivity(json: ActivityJson): Activity {
  const days = json.data.map((d) => ({ date: d.range.date, seconds: d.grand_total.total_seconds }))
  return { totalSeconds: days.reduce((a, d) => a + d.seconds, 0), days }
}

// Languages under 1% are noise (config files, Markdown); they are grouped as "Other".
export function toShares(json: LanguagesJson): Share[] {
  const main = json.data.filter((l) => l.percent >= 1)
  const rest = json.data.filter((l) => l.percent < 1).reduce((a, l) => a + l.percent, 0)
  const shares = main.map((l) => ({ name: l.name, percent: l.percent, color: languageColor(l.color ?? '') }))
  return rest >= 0.5 ? [...shares, { name: 'Other', percent: rest, color: languageColor('') }] : shares
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`WakaTime responded ${res.status}`)
  return res.json() as Promise<T>
}

export const loadActivity = () => getJson<ActivityJson>(activityUrl).then(toActivity)
export const loadLanguages = () => getJson<LanguagesJson>(languagesUrl).then(toShares)

// 5400 -> "1h 30m", 600 -> "10m"
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.round((seconds % 3600) / 60)
  return h ? `${h}h ${m}m` : `${m}m`
}

import { profile } from './about'
import { toCalendar, type Calendar } from './contributions'
import type { GithubPayload } from './github-payload'

// The owner's GitHub numbers come from the site's own function (api/github.ts), which calls the
// GitHub GraphQL API with a server-side token and is cached at the edge.

export type Share = { name: string; percent: number; color: string }
export type Github = Omit<GithubPayload, 'calendar' | 'languages'> & { calendar: Calendar; languages: Share[] }

export const githubUser = /github\.com\/([^/?#]+)/.exec(profile.socials.find((s) => s.label === 'GitHub')?.href ?? '')?.[1] ?? ''

export const languageColor = (color: string) => color || '#9c9890'

// Top languages by bytes of code across public repositories. Languages past the top six or
// under 1% are grouped as "Other", shown only when it reaches 1% itself.
export function toShares(languages: GithubPayload['languages'], top = 6): Share[] {
  const total = languages.reduce((a, l) => a + l.bytes, 0)
  if (total === 0) return []
  const all = languages.map((l) => ({ name: l.name, percent: (l.bytes / total) * 100, color: languageColor(l.color) }))
  const shown = all.slice(0, top).filter((s) => s.percent >= 1)
  const rest = 100 - shown.reduce((a, s) => a + s.percent, 0)
  return rest >= 1 ? [...shown, { name: 'Other', percent: rest, color: languageColor('') }] : shown
}

let cache: Promise<Github> | undefined

export function loadGithub(): Promise<Github> {
  cache ??= fetch('/api/github')
    .then((res) => {
      if (!res.ok) throw new Error(`/api/github responded ${res.status}`)
      return res.json() as Promise<GithubPayload>
    })
    .then((p) => ({ ...p, calendar: toCalendar(p.calendar.total, p.calendar.days), languages: toShares(p.languages) }))
    .catch((err) => {
      cache = undefined
      throw err
    })
  return cache
}

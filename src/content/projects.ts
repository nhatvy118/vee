import { parseDoc, toList } from './frontmatter'
import { profile } from './about'

// Projects are the owner's public GitHub repositories, fetched in the browser at view time.
// content/projects/projects.md lists repositories to leave out (`hide`).

export type Project = {
  name: string
  description: string
  language: string
  url: string
  homepage: string
  period: string
  pushedAt: string
}

export type Repo = {
  name: string
  description: string | null
  language: string | null
  html_url: string
  homepage: string | null
  fork: boolean
  created_at: string
  pushed_at: string
}

const files = import.meta.glob<string>('/content/projects/projects.md', { query: '?raw', import: 'default', eager: true })
const [path, raw] = Object.entries(files)[0] ?? ['/content/projects/projects.md', '']
const hidden = new Set(toList(parseDoc(path, raw).meta.hide).map((n) => n.toLowerCase()))

export const githubUser = /github\.com\/([^/?#]+)/.exec(profile.socials.find((s) => s.label === 'GitHub')?.href ?? '')?.[1] ?? ''

const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })

// "May 2026 – Aug 2026", or one month when both dates fall in it.
export function formatPeriod(from: string, to: string): string {
  const a = month.format(new Date(from))
  const b = month.format(new Date(to))
  return a === b ? a : `${a} – ${b}`
}

export function toProjects(repos: Repo[]): Project[] {
  return repos
    .filter((r) => !r.fork && !hidden.has(r.name.toLowerCase()))
    .map((r) => ({
      name: r.name,
      description: r.description ?? '',
      language: r.language ?? '',
      url: r.html_url,
      homepage: r.homepage ?? '',
      period: formatPeriod(r.created_at, r.pushed_at),
      pushedAt: r.pushed_at,
    }))
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt))
}

let cache: Promise<Project[]> | undefined

// One request per page load (GitHub allows 60 unauthenticated requests per hour per visitor).
export function loadProjects(): Promise<Project[]> {
  cache ??= fetch(`https://api.github.com/users/${githubUser}/repos?per_page=100&type=owner`)
    .then((res) => {
      if (!res.ok) throw new Error(`GitHub responded ${res.status}`)
      return res.json() as Promise<Repo[]>
    })
    .then(toProjects)
    .catch((err) => {
      cache = undefined
      throw err
    })
  return cache
}

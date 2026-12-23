import { toDocs, toList } from './frontmatter'
import { resolveImages, resolveMedia } from './media'

// One entry per file: content/experience/<slug>.md. `type` puts it under Experience, Education or Awards.
// Files starting with "_" are ignored.

export type Entry = {
  slug: string
  type: (typeof types)[number]
  title: string
  org: string
  kind: string
  period: string
  start: string
  location: string
  skills: string[]
  logo: string
  url: string
  image: string
  body: string
}

const types = ['experience', 'education', 'award'] as const

const files = import.meta.glob<string>('/content/experience/[!_]*.md', { query: '?raw', import: 'default', eager: true })

const entries: Entry[] = toDocs(files)
  .map(({ slug, dir, meta, body }) => ({
    slug,
    type: types.find((t) => t === meta.type) ?? 'experience',
    title: meta.title || slug,
    org: meta.org || '',
    kind: meta.kind || '',
    period: meta.period || '',
    start: meta.start || '',
    location: meta.location || '',
    skills: toList(meta.skills),
    logo: resolveMedia(dir, meta.logo || ''),
    url: meta.url || '',
    image: resolveMedia(dir, meta.image || ''),
    body: resolveImages(dir, body),
  }))
  .sort((a, b) => b.start.localeCompare(a.start))

export const experience = entries.filter((e) => e.type === 'experience')
export const education = entries.filter((e) => e.type === 'education')
export const awards = entries.filter((e) => e.type === 'award')

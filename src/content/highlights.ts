import { toDocs, toList } from './frontmatter'
import { resolveImages } from './media'

// One highlight per file: content/highlights/<slug>.md, shown on the Coding page newest first.
// Files starting with "_" are ignored.

export type Highlight = {
  slug: string
  title: string
  date: string // YYYY-MM
  tags: string[]
  link: string
  body: string
}

const files = import.meta.glob<string>('/content/highlights/[!_]*.md', { query: '?raw', import: 'default', eager: true })

export const highlights: Highlight[] = toDocs(files)
  .map(({ slug, dir, meta, body }) => ({
    slug,
    title: meta.title || slug,
    date: meta.date || '',
    tags: toList(meta.tags),
    link: meta.link || '',
    body: resolveImages(dir, body),
  }))
  .sort((a, b) => b.date.localeCompare(a.date))

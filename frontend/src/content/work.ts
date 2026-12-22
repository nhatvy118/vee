import { toDocs, toList } from './frontmatter'
import { resolveImages } from './media'

// One project per file: content/work/<slug>.md -> /work/<slug>. Files starting with "_" are ignored.

export type Work = {
  slug: string
  title: string
  year: string
  role: string
  summary: string
  tags: string[]
  link: string
  body: string
}

const files = import.meta.glob<string>('/content/work/[!_]*.md', { query: '?raw', import: 'default', eager: true })

export const works: Work[] = toDocs(files)
  .map(({ slug, dir, meta, body }) => ({
    slug,
    title: meta.title || slug,
    year: meta.year || '',
    role: meta.role || '',
    summary: meta.summary || '',
    tags: toList(meta.tags),
    link: meta.link || '',
    body: resolveImages(dir, body),
  }))
  .sort((a, b) => b.year.localeCompare(a.year) || a.title.localeCompare(b.title))

export const findWork = (slug: string) => works.find((w) => w.slug === slug)

import { toDocs } from './frontmatter'
import { resolveImages } from './media'

// One post per file: content/posts/<slug>.md -> /blog/<slug>. Files starting with "_" are ignored.

export type Post = {
  slug: string
  title: string
  date: string
  summary: string
  body: string
}

const files = import.meta.glob<string>('/content/posts/[!_]*.md', { query: '?raw', import: 'default', eager: true })

export const posts: Post[] = toDocs(files)
  .map(({ slug, dir, meta, body }) => ({
    slug,
    title: meta.title || slug,
    date: meta.date || '1970-01-01',
    summary: meta.summary || '',
    body: resolveImages(dir, body),
  }))
  .sort((a, b) => b.date.localeCompare(a.date))

export const findPost = (slug: string) => posts.find((p) => p.slug === slug)

import { toDocs } from './frontmatter'
import { findImages } from './media'

// One moment per file in content/memories/: front matter gives the date and title,
// every Markdown image in the body becomes a photo. Files starting with "_" are ignored.

export type Memory = {
  key: string
  src: string
  takenOn: string // YYYY-MM-DD
  caption: string
}

const files = import.meta.glob<string>('/content/memories/[!_]*.md', { query: '?raw', import: 'default', eager: true })

export const memories: Memory[] = toDocs(files)
  .flatMap(({ slug, dir, meta, body }) =>
    findImages(dir, body).map((image, i) => ({
      key: `${slug}-${i}`,
      src: image.src,
      takenOn: meta.date || '1970-01-01',
      caption: image.alt || meta.title || '',
    })),
  )
  .sort((a, b) => b.takenOn.localeCompare(a.takenOn))

import { parseDoc, toList } from './frontmatter'
import { resolveImages, resolveMedia } from './media'

const files = import.meta.glob<string>('/content/about/about.md', { query: '?raw', import: 'default', eager: true })
const [path, raw] = Object.entries(files)[0] ?? ['/content/about/about.md', '']
const { dir, meta, body } = parseDoc(path, raw)

const socialLabels: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  x: 'X',
  instagram: 'Instagram',
  facebook: 'Facebook',
  threads: 'Threads',
  website: 'Website',
}

export const profile = {
  name: meta.name || 'Your name',
  fullName: meta.fullName || meta.name || 'Your name',
  role: meta.role || '',
  intro: meta.intro || '',
  email: meta.email || '',
  cv: resolveMedia(dir, meta.cv || ''),
  avatar: resolveMedia(dir, meta.avatar || ''),
  skills: toList(meta.skills),
  languages: toList(meta.languages),
  socials: Object.entries(socialLabels)
    .filter(([key]) => meta[key])
    .map(([key, label]) => ({ key, label, href: meta[key] })),
  body: resolveImages(dir, body),
}

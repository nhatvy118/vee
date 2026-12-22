// Images and files can sit next to the Markdown that uses them (e.g. content/memories/dalat.jpg)
// or live in any storage and be referenced by full URL.

const assets = import.meta.glob<string>('/content/**/*.{jpg,jpeg,png,webp,gif,avif,svg,pdf}', {
  query: '?url',
  import: 'default',
  eager: true,
})

function join(dir: string, rel: string) {
  const parts = dir.split('/')
  for (const part of rel.split('/')) {
    if (part === '..') parts.pop()
    else if (part !== '.' && part !== '') parts.push(part)
  }
  return parts.join('/')
}

export function resolveMedia(dir: string, src: string): string {
  if (!src || /^([a-z]+:)?\/\//i.test(src) || src.startsWith('/')) return src
  return assets[join(dir, src)] ?? src
}

const imagePattern = /!\[([^\]]*)\]\(\s*([^)\s]+)([^)]*)\)/g

// Rewrites relative image paths in Markdown so they point at the bundled files.
export const resolveImages = (dir: string, body: string) =>
  body.replace(imagePattern, (_, alt, src, rest) => `![${alt}](${resolveMedia(dir, src)}${rest})`)

export const findImages = (dir: string, body: string) =>
  [...body.matchAll(imagePattern)].map(([, alt, src]) => ({ alt, src: resolveMedia(dir, src) }))

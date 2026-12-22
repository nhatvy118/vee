// Every content file is Markdown with an optional front matter block:
//
// ---
// key: value
// ---
// body…

export type Doc = {
  slug: string // file name without .md
  dir: string // folder of the file, used to resolve relative image paths
  meta: Record<string, string>
  body: string
}

export function parseDoc(path: string, raw: string): Doc {
  const dir = path.slice(0, path.lastIndexOf('/'))
  const slug = path.slice(dir.length + 1, -'.md'.length)
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  const meta: Record<string, string> = {}
  for (const line of match?.[1].split(/\r?\n/) ?? []) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
  return { slug, dir, meta, body: match ? raw.slice(match[0].length) : raw }
}

export const toDocs = (files: Record<string, string>) => Object.entries(files).map(([path, raw]) => parseDoc(path, raw))

// "Go, React, AWS" -> ["Go", "React", "AWS"]
export const toList = (value?: string) => (value ?? '').split(',').map((s) => s.trim()).filter(Boolean)

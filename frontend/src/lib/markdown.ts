import { marked } from 'marked'

// Posts come from Markdown files in this repo, so their HTML is trusted.
export const renderMarkdown = (source: string) => marked.parse(source, { async: false })

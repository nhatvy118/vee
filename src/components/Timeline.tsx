import type { Entry } from '../content/experience'
import { renderMarkdown } from '../lib/markdown'

export default function Timeline({ title, entries }: { title: string; entries: Entry[] }) {
  if (entries.length === 0) return null
  return (
    <section className="section">
      <h2>{title}</h2>
      <ol className="timeline">
        {entries.map((e) => (
          <li key={e.slug} className="timeline__item">
            <h3>{e.title}</h3>
            <p className="timeline__org">{[e.org, e.kind].filter(Boolean).join(' · ')}</p>
            <p className="timeline__meta">{[e.period, e.location].filter(Boolean).join(' · ')}</p>
            {e.body && <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(e.body) }} />}
            {e.skills.length > 0 && (
              <div className="tags">
                {e.skills.map((s) => (
                  <span key={s} className="tag">
                    {s}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

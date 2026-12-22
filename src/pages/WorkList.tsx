import { education, experience, type Entry } from '../content/work'
import { renderMarkdown } from '../lib/markdown'

function Timeline({ title, entries }: { title: string; entries: Entry[] }) {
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

export default function WorkList() {
  return (
    <div className="page page--narrow">
      <p className="eyebrow">Work</p>
      <h1>Experience &amp; education</h1>
      <Timeline title="Experience" entries={experience} />
      <Timeline title="Education" entries={education} />
    </div>
  )
}

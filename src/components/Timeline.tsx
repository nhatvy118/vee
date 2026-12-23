import type { Entry } from '../content/experience'
import { renderMarkdown } from '../lib/markdown'

// The company (experience), the school (education) or the award name (award) links to its website when `url` is set.
function Linked({ href, children }: { href: string; children: React.ReactNode }) {
  return href ? (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ) : (
    <>{children}</>
  )
}

export default function Timeline({ title, entries }: { title: string; entries: Entry[] }) {
  if (entries.length === 0) return null
  return (
    <section className="section">
      <h2>{title}</h2>
      <ol className="timeline">
        {entries.map((e) => (
          <li key={e.slug} className={`timeline__item ${e.logo ? 'timeline__item--logo' : ''}`}>
            {e.logo && (
              <a className="timeline__logo" href={e.url || undefined} target="_blank" rel="noreferrer" tabIndex={-1}>
                <img src={e.logo} alt="" />
              </a>
            )}
            <h3>{e.type !== 'experience' ? <Linked href={e.url}>{e.title}</Linked> : e.title}</h3>
            <p className="timeline__org">
              {e.type === 'experience' ? <Linked href={e.url}>{e.org}</Linked> : e.org}
              {e.kind && ` · ${e.kind}`}
            </p>
            <p className="timeline__meta">{[e.period, e.location].filter(Boolean).join(' · ')}</p>
            {e.image && (
              <a className="timeline__media" href={e.image} target="_blank" rel="noreferrer">
                <img src={e.image} alt={`${e.title} certificate`} loading="lazy" />
              </a>
            )}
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

import { useEffect, useState } from 'react'
import ContributionGraph from '../components/ContributionGraph'
import { type Highlight, highlights } from '../content/highlights'
import { renderMarkdown } from '../lib/markdown'
import { githubUser, loadGithub, type Github, type Share } from '../content/github'
import { activityUrl, formatDuration, languagesUrl, loadActivity, loadLanguages, type Activity } from '../content/wakatime'

// Each source loads on its own; a section whose source fails or is not configured stays hidden.
function useLoad<T>(load: (() => Promise<T>) | null): T | null {
  const [value, setValue] = useState<T | null>(null)
  useEffect(() => {
    load?.().then(setValue, () => setValue(null))
  }, [load])
  return value
}

const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="figure">
      <span className="figure__value">{value}</span>
      <span className="figure__label">{label}</span>
    </div>
  )
}

// One editorial row: title and note on the left, the content on the right.
function Section({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="coding-section" aria-label={title}>
      <header className="coding-section__head">
        <h2>{title}</h2>
        {note && <div className="muted">{note}</div>}
      </header>
      <div className="coding-section__body">{children}</div>
    </section>
  )
}

// "312 commits", "8 pull requests"…, leaving out the kinds with none.
function Breakdown({ totals }: { totals: Github['totals'] }) {
  const parts = [
    plural(totals.commits, 'commit'),
    plural(totals.pullRequests, 'pull request'),
    plural(totals.reviews, 'review'),
    plural(totals.issues, 'issue'),
    plural(totals.repositories, 'new repo'),
    `${totals.private.toLocaleString('en-US')} in private repos`,
  ].filter((p) => !p.startsWith('0 '))
  return (
    <ul className="coding-breakdown">
      {parts.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  )
}

const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })

function Highlights({ items }: { items: Highlight[] }) {
  return (
    <ol className="highlight-list">
      {items.map((h, i) => (
        <li key={h.slug} className="highlight">
          <span className="highlight__index">{String(i + 1).padStart(2, '0')}</span>
          <div>
            <h3 className="highlight__title">
              {h.link ? (
                <a href={h.link} target="_blank" rel="noreferrer">
                  {h.title}
                  <svg className="highlight__arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                    <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </a>
              ) : (
                h.title
              )}
            </h3>
            {h.body.trim() && <div className="prose highlight__body" dangerouslySetInnerHTML={{ __html: renderMarkdown(h.body) }} />}
            {(h.date || h.tags.length > 0) && (
              <p className="highlight__meta muted">
                {[h.date && monthFormat.format(new Date(`${h.date}-01T00:00:00Z`)), ...h.tags].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

// A labelled horizontal bar per row, scaled to the largest value.
function BarList({ rows }: { rows: { key: string; label: React.ReactNode; value: number; text: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <ul className="bar-list">
      {rows.map((r) => (
        <li key={r.key}>
          <span className="bar-list__label">{r.label}</span>
          <span className="bar-list__track">
            <span style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <span className="bar-list__value">{r.text}</span>
        </li>
      ))}
    </ul>
  )
}

function ActivityBars({ activity }: { activity: Activity }) {
  const max = Math.max(...activity.days.map((d) => d.seconds), 1)
  return (
    <div className="bars">
      {activity.days.map((d) => (
        <span
          key={d.date}
          className="bars__bar"
          style={{ height: `${Math.max((d.seconds / max) * 100, 2)}%` }}
          title={`${formatDuration(d.seconds)} on ${dayFormat.format(new Date(`${d.date}T00:00:00Z`))}`}
        />
      ))}
    </div>
  )
}

function Languages({ shares }: { shares: Share[] }) {
  return (
    <>
      <div className="lang-bar" aria-hidden>
        {shares.map((s) => (
          <span key={s.name} style={{ width: `${s.percent}%`, background: s.color }} />
        ))}
      </div>
      <ul className="lang-legend">
        {shares.map((s) => (
          <li key={s.name}>
            <span className="lang-dot" style={{ background: s.color }} />
            {s.name} <span className="muted">{s.percent.toFixed(0)}%</span>
          </li>
        ))}
      </ul>
    </>
  )
}

export default function Coding() {
  const github = useLoad<Github>(loadGithub)
  const activity = useLoad<Activity>(activityUrl ? loadActivity : null)
  const wakaLanguages = useLoad<Share[]>(languagesUrl ? loadLanguages : null)

  const languages = wakaLanguages?.length
    ? { shares: wakaLanguages, source: 'Share of coding time, from WakaTime.' }
    : github?.languages.length
      ? { shares: github.languages, source: `Share of my public GitHub commits since ${github.since}, by each repository’s main language.` }
      : null
  const allTime = github?.years.reduce((a, y) => a + y.total, 0) ?? 0

  return (
    <div className="page">
      <p className="eyebrow">Coding</p>
      <h1>How I code</h1>

      <div className="figures">
        {activity && <Figure value={formatDuration(activity.totalSeconds)} label={`coded in the last ${plural(activity.days.length, 'day')}`} />}
        {github && <Figure value={plural(github.calendar.streak.current, 'day')} label="current streak" />}
        {github && <Figure value={plural(github.calendar.streak.longest, 'day')} label="longest streak this year" />}
        {github && <Figure value={allTime.toLocaleString('en-US')} label={`contributions since ${github.since}`} />}
        {github && <Figure value={String(github.publicRepos)} label="public repositories" />}
      </div>

      {highlights.length > 0 && (
        <Section title="Highlights" note="Work I am proud of.">
          <Highlights items={highlights} />
        </Section>
      )}

      {github && (
        <>
          <Section title="Activity" note={<Breakdown totals={github.totals} />}>
            <ContributionGraph calendar={github.calendar} />
          </Section>
          {github.topRepos.length > 0 && (
            <Section title="Most active" note="Repositories I committed to most in the last year.">
              <BarList
                rows={github.topRepos.map((r) => ({
                  key: r.name,
                  label: (
                    <a href={r.url} target="_blank" rel="noreferrer">
                      {r.name}
                    </a>
                  ),
                  value: r.commits,
                  text: plural(r.commits, 'commit'),
                }))}
              />
            </Section>
          )}
          <Section title="Year by year" note="Contributions per calendar year.">
            <BarList rows={[...github.years].reverse().map((y) => ({ key: String(y.year), label: y.year, value: y.total, text: y.total.toLocaleString('en-US') }))} />
          </Section>
        </>
      )}

      {activity && activity.days.length > 0 && (
        <Section title="Time in the editor" note={`${formatDuration(activity.totalSeconds)} over the last ${plural(activity.days.length, 'day')}, tracked by WakaTime.`}>
          <ActivityBars activity={activity} />
        </Section>
      )}
      {languages && (
        <Section title="Languages" note={languages.source}>
          <Languages shares={languages.shares} />
        </Section>
      )}

      <p className="coding-more">
        <a href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer" className="btn btn--light">
          See all my repositories on GitHub →
        </a>
      </p>
    </div>
  )
}

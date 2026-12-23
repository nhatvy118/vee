import { useEffect, useState } from 'react'
import ContributionGraph from '../components/ContributionGraph'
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

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="stat">
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
    </div>
  )
}

// "312 commits · 8 pull requests · 3 reviews", leaving out the kinds with none.
function Breakdown({ totals }: { totals: Github['totals'] }) {
  const parts = [
    plural(totals.commits, 'commit'),
    plural(totals.pullRequests, 'pull request'),
    plural(totals.reviews, 'review'),
    plural(totals.issues, 'issue'),
    plural(totals.repositories, 'new repo'),
    `${totals.private.toLocaleString('en-US')} in private repos`,
  ].filter((p) => !p.startsWith('0 '))
  return <p className="muted coding-breakdown">{parts.join(' · ')}</p>
}

function Pinned({ repos }: { repos: Github['pinned'] }) {
  return (
    <section className="coding-block" aria-label="Pinned repositories">
      <h2>Featured work</h2>
      <div className="repo-grid">
        {repos.map((r) => (
          <a key={r.name} className="repo-card" href={r.homepage || r.url} target="_blank" rel="noreferrer">
            <h3>{r.name}</h3>
            {r.description && <p className="muted">{r.description}</p>}
            <p className="repo-card__meta">
              {r.language && (
                <span>
                  <span className="lang-dot" style={{ background: r.color || undefined }} />
                  {r.language}
                </span>
              )}
              {r.stars > 0 && <span>★ {r.stars}</span>}
            </p>
          </a>
        ))}
      </div>
    </section>
  )
}

// A labelled horizontal bar per row, scaled to the largest value.
function BarList({ title, note, rows }: { title: string; note: string; rows: { key: string; label: React.ReactNode; value: number; text: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <section className="coding-block" aria-label={title}>
      <h2>{title}</h2>
      <p className="muted">{note}</p>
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
    </section>
  )
}

function ActivityBars({ activity }: { activity: Activity }) {
  const max = Math.max(...activity.days.map((d) => d.seconds), 1)
  return (
    <section className="coding-block" aria-label="Daily coding time">
      <h2>Time in the editor</h2>
      <p className="muted">
        {formatDuration(activity.totalSeconds)} over the last {plural(activity.days.length, 'day')}, tracked by WakaTime.
      </p>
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
    </section>
  )
}

function Languages({ shares, source }: { shares: Share[]; source: string }) {
  return (
    <section className="coding-block" aria-label="Languages">
      <h2>Languages</h2>
      <p className="muted">{source}</p>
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
    </section>
  )
}

export default function Coding() {
  const github = useLoad<Github>(loadGithub)
  const activity = useLoad<Activity>(activityUrl ? loadActivity : null)
  const wakaLanguages = useLoad<Share[]>(languagesUrl ? loadLanguages : null)

  const languages = wakaLanguages?.length
    ? { shares: wakaLanguages, source: 'Share of coding time, from WakaTime.' }
    : github?.languages.length
      ? { shares: github.languages, source: 'Share of code across my public repositories on GitHub.' }
      : null
  const allTime = github?.years.reduce((a, y) => a + y.total, 0) ?? 0

  return (
    <div className="page">
      <p className="eyebrow">Coding</p>
      <h1>How I code</h1>

      <div className="stats">
        {activity && <Stat value={formatDuration(activity.totalSeconds)} label={`coded in the last ${plural(activity.days.length, 'day')}`} />}
        {github && <Stat value={plural(github.calendar.streak.current, 'day')} label="current streak" />}
        {github && <Stat value={plural(github.calendar.streak.longest, 'day')} label="longest streak in the last year" />}
        {github && <Stat value={allTime.toLocaleString('en-US')} label={`contributions since ${github.since}`} />}
        {github && <Stat value={String(github.publicRepos)} label="public repositories" />}
      </div>

      {github && (
        <>
          <ContributionGraph calendar={github.calendar} />
          <Breakdown totals={github.totals} />
          {github.pinned.length > 0 && <Pinned repos={github.pinned} />}
          <div className="coding-columns">
            {github.topRepos.length > 0 && (
              <BarList
                title="Most active"
                note="Repositories I committed to most in the last year."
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
            )}
            <BarList
              title="Year by year"
              note="Contributions per calendar year."
              rows={[...github.years].reverse().map((y) => ({ key: String(y.year), label: y.year, value: y.total, text: y.total.toLocaleString('en-US') }))}
            />
          </div>
        </>
      )}

      {activity && activity.days.length > 0 && <ActivityBars activity={activity} />}
      {languages && <Languages {...languages} />}

      <p className="coding-more">
        <a href={`https://github.com/${githubUser}`} target="_blank" rel="noreferrer" className="btn btn--light">
          See all my repositories on GitHub →
        </a>
      </p>
    </div>
  )
}

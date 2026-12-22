import { useEffect, useState } from 'react'
import ContributionGraph from '../components/ContributionGraph'
import { githubUser, loadProjects, type Project } from '../content/projects'

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; projects: Project[] }

export default function Projects() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    loadProjects().then(
      (projects) => setState({ status: 'ready', projects }),
      () => setState({ status: 'error' }),
    )
  }, [])

  const profileUrl = `https://github.com/${githubUser}`

  return (
    <div className="page">
      <p className="eyebrow">Projects</p>
      <h1>Things I&apos;ve built</h1>

      <ContributionGraph />

      {state.status === 'loading' && <p className="muted">Loading projects from GitHub…</p>}

      {state.status === 'error' && (
        <p className="muted">
          Couldn&apos;t load projects right now. See them on{' '}
          <a href={profileUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>
          .
        </p>
      )}

      {state.status === 'ready' && (
        <div className="post-list">
          {state.projects.map((p) => (
            <div key={p.name} className="post-row project-row">
              <span className="muted project-row__period">{p.period}</span>
              <div>
                <h3>
                  <a href={p.url} target="_blank" rel="noreferrer">
                    {p.name}
                  </a>
                </h3>
                {p.description && <p className="muted">{p.description}</p>}
                <p className="project-row__meta">
                  {p.language && <span className="tag">{p.language}</span>}
                  {p.homepage && (
                    <a href={p.homepage} target="_blank" rel="noreferrer">
                      Live site →
                    </a>
                  )}
                </p>
              </div>
              <a href={p.url} target="_blank" rel="noreferrer" className="post-row__arrow" aria-label={`${p.name} on GitHub`}>
                →
              </a>
            </div>
          ))}
          {state.projects.length === 0 && <p className="muted">No public projects yet.</p>}
        </div>
      )}
    </div>
  )
}

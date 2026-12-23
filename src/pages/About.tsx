import Timeline from '../components/Timeline'
import { profile } from '../content/about'
import { awards, education, experience } from '../content/experience'
import { renderMarkdown } from '../lib/markdown'

export default function About() {
  return (
    <article className="page">
      <p className="eyebrow">About</p>
      <h1>A little about me</h1>
      <div className="about">
        <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(profile.body) }} />
        <aside className="about__side">
          <dl className="toolkit">
            {profile.skills.map((g) => (
              <div key={g.label || 'skills'} className="toolkit__row">
                <dt>{g.label || 'Skills'}</dt>
                <dd>{g.items.join(' · ')}</dd>
              </div>
            ))}
            {profile.languages.length > 0 && (
              <div className="toolkit__row">
                <dt>Speaks</dt>
                <dd>{profile.languages.join(' · ')}</dd>
              </div>
            )}
          </dl>
          {profile.cv && (
            <a href={profile.cv} className="btn btn--dark" target="_blank" rel="noreferrer">
              Download CV
            </a>
          )}
        </aside>
      </div>
      <Timeline title="Experience" entries={experience} />
      <Timeline title="Education" entries={education} />
      <Timeline title="Awards" entries={awards} />
    </article>
  )
}

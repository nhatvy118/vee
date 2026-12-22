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
          <div>
            <p className="eyebrow">Skills</p>
            <div className="tags">
              {profile.skills.map((s) => (
                <span key={s} className="tag">
                  {s}
                </span>
              ))}
            </div>
          </div>
          {profile.languages.length > 0 && (
            <div>
              <p className="eyebrow">Languages</p>
              <div className="tags">
                {profile.languages.map((l) => (
                  <span key={l} className="tag">
                    {l}
                  </span>
                ))}
              </div>
            </div>
          )}
          {profile.cv && (
            <a href={profile.cv} className="btn btn--dark" target="_blank" rel="noreferrer">
              Download CV
            </a>
          )}
        </aside>
      </div>
      <div className="page--narrow">
        <Timeline title="Experience" entries={experience} />
        <Timeline title="Education" entries={education} />
        <Timeline title="Awards" entries={awards} />
      </div>
    </article>
  )
}
